import test from 'node:test'
import Stripe from 'stripe'
import assert from 'node:assert/strict'
import mongoose from 'mongoose'
import { randomUUID } from 'node:crypto'
import User from '../models/User.js'
import Product from '../models/Product.js'
import Address from '../models/Address.js'
import Order from '../models/Order.js'
import Review from '../models/Review.js'
import {purchaseHistory,planGuest} from '../controllers/planController.js'
import {catalog,editProduct} from '../controllers/productController.js'
import {markDelivered,stripeWebhooks} from '../controllers/orderController.js'
import {saveReview,reviews} from '../controllers/reviewController.js'
import {quoteCart,createOrder,settleCheckout,reconcileHolds} from '../services/checkout.js'

async function call(handler,body,id) {
    let data
    await handler({body,params:{id}}, {json: value => {data=value}})
    return data
}

// Opt in explicitly. Never connect to the application's configured database.
const uri = process.env.TEST_MONGO_URI
test('checkout, inventory and reviews on a local replica set', {skip: !uri}, async t=>{
    assert.match(uri,/^mongodb:\/\/127\.0\.0\.1:\d+\/?$/)
    await mongoose.connect(uri,{dbName:'greencart_test_'+randomUUID().replaceAll('-',''),serverSelectionTimeoutMS:4000})
    t.after(async ()=>{
        await mongoose.connection.dropDatabase()
        await mongoose.disconnect()
    })
    await Promise.all([User,Product,Address,Order,Review].map(model=>model.init()))
    const fields = {name:'Milk',price:60,offerPrice:55,brand:'Test',unit:'L',packSize:1,category:'Dairy',
        description:['Fresh'],image:['milk.png'],stock:1,lowStockThreshold:2}
    const milk = await Product.create(fields)
    const product = milk.id
    const user = await User.create({name:'A',email:'a@test.invalid',password:'unused',cartItems:{[product]:1,other:3}})
    const userId = user.id
    const address = (await Address.create({userId,firstName:'A', lastName:'B',email:user.email,street:'Main',
        city:'Town',state:'State',zipcode:12345,country:'Country',phone:'12345'})).id
    const items = [{product,quantity:1}]
    const quote = await quoteCart(items)
    const input = {items,userId,address,revision:quote.revision,checkoutKey:randomUUID()}
    await assert.rejects(createOrder({...input,revision:'old'}),/basket changed/)
    await assert.rejects(createOrder({...input,userId:new mongoose.Types.ObjectId().toString()}),/address/)
    const race = await Promise.allSettled([createOrder(input),createOrder({...input,checkoutKey:randomUUID()})])
    assert.equal(race.filter(r=>r.status==='fulfilled').length,1)
    const order = await Order.findOne()
    assert.equal(order.amount,56.1)
    assert.equal(await Order.countDocuments(),1)
    assert.equal((await Product.findById(product)).stock,0)
    assert.equal((await Product.findById(product)).inStock,false)
    assert.deepEqual((await User.findById(userId)).cartItems,{other:3})
    assert.equal((await call(editProduct,{...fields,id:product,updatedAt:milk.updatedAt.toISOString()})).success,false)
    const edit = await call(editProduct,{...fields,id:product,stock:3,offerPrice:53,
        updatedAt:(await Product.findById(product)).updatedAt.toISOString()})
    assert.equal(edit.success,true,edit.message)
    assert.equal((await Order.findById(order.id)).items[0].unitMinor,5500)

    const review = {userId,rating:4,comment:'Good'}
    assert.equal((await call(saveReview,review,product)).success,false)
    assert.deepEqual((await catalog()).bestSellers,[])
    assert.equal((await call(markDelivered,{id:order.id})).success,true)
    assert.equal((await call(saveReview,{...review,userId:'another'},product)).success,false)
    assert.equal((await call(saveReview,{...review,rating:6},product)).success,false)
    assert.equal((await call(saveReview,review,product)).success,true)
    assert.equal((await call(saveReview,{...review,rating:5},product)).success,true)
    const result = await catalog()
    assert.equal(result.products[0].reviewCount,1)
    assert.equal(result.products[0].averageRating,5)
    assert.deepEqual(result.bestSellers,[product])
    assert.equal((await call(reviews,{},product)).reviews[0].userId,undefined)

    const updated = await quoteCart(items)
    const online = {...input,revision:updated.revision,checkoutKey:randomUUID()}
    const checkout = {id:'cs_test',expires_at:Math.floor(Date.now()/1000)+1900}
    await createOrder(online,checkout)
    const held = await Product.findById(product)
    assert.equal(held.stock,2)
    assert.equal(held.reserved,1)
    const expired = {...checkout,status:'expired'}
    await Promise.all([settleCheckout(expired),settleCheckout(expired)])
    assert.equal((await Product.findById(product)).stock,3)
    await createOrder({...online,checkoutKey:randomUUID()},{...checkout,id:'cs_paid'})
    const paid = {id:'cs_paid',payment_status:'paid',amount_total:updated.totalMinor,currency:updated.currency.toLowerCase()}
    await assert.rejects(settleCheckout({...paid,amount_total:1}),/mismatch/)
    // Verify the real Stripe signature parser using a local test signature.
    const stripe = new Stripe('sk_test_local')
    process.env.STRIPE_SECRET_KEY = 'sk_test_local'
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_test_local'
    const payload = JSON.stringify({type:'checkout.session.completed',data:{object:paid}})
    const signature = stripe.webhooks.generateTestHeaderString({payload,secret:process.env.STRIPE_WEBHOOK_SECRET})
    const webhook = async header=>{
        let status=200
        await stripeWebhooks({body:Buffer.from(payload),headers:{'stripe-signature':header}},{
            status(code){status=code;return this},send(){},json(){},sendStatus(code){status=code}
        })
        return status
    }
    assert.equal(await webhook('invalid'),400)
    assert.equal((await Product.findById(product)).reserved,1)
    assert.deepEqual(await Promise.all([webhook(signature),webhook(signature)]),[200,200])
    const final = await Product.findById(product)
    assert.equal(final.stock,2)
    assert.equal(final.reserved,0)
    assert.equal(await Order.countDocuments({stripeSessionId:paid.id,isPaid:true}),1)
    const past = Math.floor(Date.now()/1000)-120
    await createOrder({...online,checkoutKey:randomUUID()},{id:'cs_missing',expires_at:past})
    await createOrder({...online,checkoutKey:randomUUID()},{id:'cs_late_paid',expires_at:past})
    assert.equal((await Product.findById(product)).stock,0)
    await reconcileHolds(async id=>id==='cs_missing' ? {...expired,id} : {...paid,id})
    const recovered = await Product.findById(product)
    assert.equal(recovered.stock,1)
    assert.equal(recovered.reserved,0)
    assert.equal(recovered.inStock,true)
    assert.equal((await Order.findOne({stripeSessionId:'cs_late_paid'})).isPaid,true)
    await Product.updateOne({_id:product},{stock:0})
    assert.deepEqual((await catalog()).bestSellers,[])

    const other = await Product.create({...fields, name:'Butter',stock:12})
    await Product.updateOne({_id:product},{stock:1})
    await Order.create({userId,address,amount:100,paymentType:'COD',isPaid:true,status:'Delivered',
        items:[{product:other.id,quantity:4}]})
    await Order.create({userId,address,amount:300,paymentType:'Online',isPaid:true,status:'Order Placed',
        items:[{product,quantity:10}]})
    assert.deepEqual((await catalog()).bestSellers,[other.id,product])
    const history = await purchaseHistory(userId)
    assert.equal(history.get(product),1)
    assert.equal(history.get(other.id),1)
    assert.equal((await purchaseHistory('another')).size,0)
    const guest = await call(planGuest,{text:'milk',userId})
    assert.equal(guest.plan.rows[0].selected.usual,0)
    await assert.rejects(Product.create({...fields,stock:-1}))
    await assert.rejects(Product.create({...fields,stock:1.2}))
    await assert.rejects(Product.create({...fields,offerPrice:100}))
    await assert.rejects(Product.create({...fields,unit:'pcs',packSize:0.1}))
})
