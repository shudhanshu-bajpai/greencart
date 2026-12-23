import Product from '../models/Product.js'
import Order from '../models/Order.js'
import {planList} from '../services/plan.js'

export async function purchaseHistory(userId) {
    const orders = await Order.find({userId,status:'Delivered',isPaid:true})
        .sort({deliveredAt:-1,createdAt:-1}).limit(30).select('items.product').lean()
    const history = new Map()
    for (const order of orders) {
        for (const id of new Set(order.items.map(i=>i.product))) history.set(id,(history.get(id)||0)+1)
    }
    return history
}

async function build(req,res,userId) {
    try {
        const {text,cart,budgetMinor,locks} = req.body
        const [products,history] = await Promise.all([
            Product.find().select('name image brand packSize unit offerPrice stock inStock').lean(),
            userId ? purchaseHistory(userId) : new Map()
        ])
        const plan = planList({text,cart,budgetMinor,locks},products,history)
        res.json({success:true,plan})
    } catch (error) {res.json({success:false,message:error.message})}
}

// Guest requests never use an identity supplied in the body.
export const planGuest = (req,res)=>build(req,res,null)
export const planPersonal = (req,res)=>build(req,res,req.body.userId)
