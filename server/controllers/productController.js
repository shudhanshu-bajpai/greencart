import Stripe from 'stripe'
import {reconcileHolds} from '../services/checkout.js'
import Product from '../models/Product.js'
import Review from '../models/Review.js'
import Order from '../models/Order.js'
import {v2 as cloudinary} from 'cloudinary'
import {unlink} from 'node:fs/promises'
import {storeCurrency} from '../services/pricing.js'

function productFields(data) {
    const {name, category, description, brand, packSize, unit, price, offerPrice, stock, lowStockThreshold} = data
    if (!name?.trim() || !category?.trim() || !unit || !Array.isArray(description) ||
        [price,offerPrice,packSize,stock,lowStockThreshold].some(n => typeof n !== 'number' || !Number.isFinite(n)))
        throw new Error('Complete the product, price, pack and inventory fields')
    return {name,category,brand,description,packSize,unit,price,offerPrice,stock,lowStockThreshold}
}

export async function addProduct(req,res) {
    try {
        if (!req.files?.length) throw new Error('Choose a product image')
        const product = new Product(productFields(JSON.parse(req.body.productData)))
        await product.validate()
        product.image = await Promise.all(req.files.map(async file =>
            (await cloudinary.uploader.upload(file.path,{resource_type:'image'})).secure_url))
        await product.save()
        res.json({success:true,message:'Product added'})
    } catch (error) { res.json({success:false,message:error.message}) }
    finally { await Promise.allSettled((req.files || []).map(file=>unlink(file.path))) }
}

export async function editProduct(req,res) {
    try {
        const {id,updatedAt} = req.body
        if (typeof id !== 'string' || typeof updatedAt !== 'string') throw new Error('Refresh the product list')
        const changes = productFields(req.body)
        await new Product(changes).validate()
        // The timestamp also changes when checkout moves inventory.
        const result = await Product.updateOne({_id:id,updatedAt},
            {$set:{...changes,inStock:changes.stock > 0}}, {runValidators:true})
        if (!result.matchedCount) throw new Error('Product or stock changed. Reopen the editor and retry.')
        res.json({success:true,message:'Product updated'})
    } catch (error) { res.json({success:false,message:error.message}) }
}

export async function catalog() {
    const [products,ratings,sales] = await Promise.all([
        Product.find().lean(),
        Review.aggregate([{$group:{_id:'$product', averageRating:{$avg:'$rating'},reviewCount:{$sum:1}}}]),
        Order.aggregate([
            {$match:{status:'Delivered',isPaid:true}},
            {$unwind:'$items'},
            {$group:{_id:'$items.product', units:{$sum:'$items.quantity'}}},
            {$sort:{units:-1,_id:1}}
        ])
    ])
    const summaries = new Map(ratings.map(r=>[r._id,r]))
    const available = new Set()
    for (const p of products) {
        const id = String(p._id)
        const rating = summaries.get(id)
        p.averageRating = rating?.averageRating ?? null
        p.reviewCount = rating?.reviewCount ?? 0
        if (p.stock != null) p.inStock = p.stock > 0
        if (p.inStock) available.add(id)
    }
    const bestSellers = sales.filter(s=>available.has(s._id)).slice(0,5).map(s=>s._id)
    return {products,bestSellers,currency:storeCurrency()}
}

export async function productList(req,res) {
    try {
        if (process.env.STRIPE_SECRET_KEY) {
            await reconcileHolds(id=>new Stripe(process.env.STRIPE_SECRET_KEY,{timeout:3000,maxNetworkRetries:0})
                .checkout.sessions.retrieve(id))
        }
        res.json({success:true,...await catalog()})
    } catch (error) { res.json({success:false,message:error.message}) }
}

export async function productById(req,res) {
    try {
        const product = await Product.findById(req.query.id || req.body.id).lean()
        if (product?.stock != null) product.inStock = product.stock > 0
        res.json({success:true,product})
    } catch (error) { res.json({success:false,message:error.message}) }
}
