import Stripe from 'stripe'
import {randomUUID} from 'node:crypto'
import Address from '../models/Address.js'
import Order from '../models/Order.js'
import {allowedOrigins} from '../configs/origins.js'
import {createOrder, quoteCart, settleCheckout} from '../services/checkout.js'
import {stripeLines} from '../services/pricing.js'

const stripe = () => new Stripe(process.env.STRIPE_SECRET_KEY)
const fail = (res, error) => res.json({success:false, message:error.message})

export async function getQuote(req,res) {
    try {
        const quote = await quoteCart(req.body.items)
        res.json({success:true, quote, key:randomUUID()})
    } catch (error) { fail(res,error) }
}

async function placeOrder(req,res,online) {
    let checkout
    try {
        const {userId,items,address,revision,key} = req.body
        if (typeof address !== 'string' || !/^[a-f0-9]{24}$/.test(address) ||
            typeof key !== 'string' || !/^[a-f0-9-]{36}$/.test(key)) throw new Error('Invalid checkout details')
        const checkoutKey = userId + ':' + key
        const existing = await Order.findOne({checkoutKey})
        if (existing) {
            if (existing.status === 'Expired') throw new Error('Checkout expired. Refresh your basket.')
            if (existing.status === 'Awaiting payment') {
                const prior = await stripe().checkout.sessions.retrieve(existing.stripeSessionId)
                if (prior.status === 'open') return res.json({success:true,url:prior.url})
                await settleCheckout(prior)
                if (prior.payment_status !== 'paid') throw new Error('Review your payment status')
            }
            return res.json({success:true})
        }
        if (online) {
            if (!await Address.exists({_id:address,userId})) throw new Error('Choose your own saved address')
            const origin = req.headers.origin
            if (!allowedOrigins.includes(origin)) throw new Error('Unrecognized checkout origin')
            const quote = await quoteCart(items)
            if (quote.revision !== revision) throw new Error('Prices changed. Review the new total.')
            // The URL stays private until the inventory transaction commits.
            checkout = await stripe().checkout.sessions.create({
                mode:'payment', payment_method_types:['card'], line_items:stripeLines(quote),
                expires_at: Math.floor(Date.now()/1000) + 31*60,
                success_url: origin + '/loader?session_id={CHECKOUT_SESSION_ID}',
                cancel_url: origin + '/loader?cancel=1&key=' + key,
                metadata:{userId, checkoutKey}
            })
        }
        await createOrder({userId,items,address,revision,checkoutKey},checkout)
        res.json({success:true, url:checkout?.url})
    } catch (error) {
        if (checkout) await stripe().checkout.sessions.expire(checkout.id).catch(()=>{})
        if (error.code === 11000) return res.json({success:false,message:'Order already submitted. Check My Orders.'})
        fail(res,error)
    }
}

export const placeOrderCOD = (req,res) => placeOrder(req,res,false)
export const placeOrderStripe = (req,res) => placeOrder(req,res,true)

export async function syncCheckout(req,res) {
    try {
        const {userId,cancel,key} = req.body
        const filter = cancel && typeof key === 'string' ? {checkoutKey:userId+':'+key}
            : {stripeSessionId:typeof req.body.sessionId === 'string' ? req.body.sessionId : ''}
        const order = await Order.findOne({userId,paymentType:'Online',...filter})
        if (!order) throw new Error('Checkout not found')
        const sessionId = order.stripeSessionId
        if (order.status !== 'Awaiting payment') return res.json({success:true, paid:order.isPaid})
        const sessions = stripe().checkout.sessions
        let checkout = await sessions.retrieve(sessionId)
        if (cancel && checkout.status === 'open') checkout = await sessions.expire(sessionId)
        await settleCheckout(checkout)
        res.json({success:true,paid:checkout.payment_status === 'paid'})
    } catch (error) { fail(res,error) }
}

export async function stripeWebhooks(req,res) {
    let event
    try {
        event = stripe().webhooks.constructEvent(req.body,req.headers['stripe-signature'],process.env.STRIPE_WEBHOOK_SECRET)
    } catch {
        return res.status(400).send('Invalid signature')
    }
    try {
        if (['checkout.session.completed','checkout.session.expired','checkout.session.async_payment_succeeded'].includes(event.type)) {
            await settleCheckout(event.data.object)
        } else if (event.type === 'payment_intent.succeeded') {
            // Continue supporting existing webhook subscriptions and pre-upgrade sessions.
            const [checkout] = (await stripe().checkout.sessions.list({payment_intent:event.data.object.id})).data
            if (checkout?.metadata?.orderId) {
                await Order.updateOne({_id:checkout.metadata.orderId, paymentType:'Online',
                    stripeSessionId:{$exists:false}}, {isPaid:true})
            } else if (checkout) await settleCheckout(checkout)
        }
        res.json({received:true})
    } catch (error) {
        console.error('Payment reconciliation failed',error.message)
        res.sendStatus(500)
    }
}

async function listOrders(res,filter) {
    try {
        const orders = await Order.find({...filter, $or:[{paymentType:'COD'},{isPaid:true}]})
            .select('-checkoutKey -stripeSessionId').populate('items.product address').sort({createdAt:-1})
        res.json({success:true,orders})
    } catch (error) { fail(res,error) }
}
export const getUserOrders = (req,res)=>listOrders(res,{userId:req.body.userId})
export const getAllOrders = (req,res)=>listOrders(res,{})

export async function markDelivered(req,res) {
    try {
        const {id} = req.body
        if (typeof id !== 'string') throw new Error('Invalid order')
        const order = await Order.findOneAndUpdate({_id:id, status:'Order Placed',
            $or:[{paymentType:'COD'},{isPaid:true}]}, {status:'Delivered',deliveredAt:new Date(),isPaid:true})
        if (!order) throw new Error('Only confirmed orders can be delivered')
        res.json({success:true})
    } catch (error) { fail(res,error) }
}
