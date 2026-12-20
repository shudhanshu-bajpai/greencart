import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'
import Address from '../models/Address.js'
import { makeQuote, validateItems } from './pricing.js'

export async function quoteCart(items, session = null) {
    validateItems(items)
    const products = await Product.find({_id: {$in: items.map(i => i.product)}}).session(session).lean()
    return makeQuote(items, products)
}

// Update both counters and the legacy flag in the same database write.
function moveStock(availableDelta, heldDelta) {
    return [
        {$set: {
            stock: {$add: ['$stock', availableDelta]},
            reserved: {$add: [{$ifNull: ['$reserved', 0]}, heldDelta]}
        }},
        {$set: {inStock: {$gt: ['$stock', 0]}}}
    ]
}

// Only remove purchased quantities. A shopper can add other items while paying.
async function subtractCart(order, session) {
    const user = await User.findById(order.userId).session(session)
    if (!user) return
    const cart = {...user.cartItems}
    for (const {product, quantity} of order.items) {
        if (cart[product] > quantity) cart[product] -= quantity
        else delete cart[product]
    }
    await User.updateOne({_id: user._id}, {cartItems: cart}, {session})
}

export async function createOrder(input, checkout) {
    const {userId, address, items, revision, checkoutKey} = input
    return mongoose.connection.transaction(async session => {
        if (!await Address.exists({_id: address, userId}).session(session))
            throw new Error('Choose your own saved address')
        const quote = await quoteCart(items, session)
        if (quote.revision !== revision) throw new Error('Your basket changed. Please review the new total.')
        for (const line of quote.items) {
            if (!line.tracked) continue
            const {quantity} = line
            const result = await Product.updateOne(
                {_id: line.product, stock: {$gte: quantity}},
                moveStock(-quantity, checkout ? quantity : 0), {session})
            if (!result.modifiedCount) throw new Error('Insufficient stock for ' + line.name)
        }
        const [order] = await Order.create([{
            ...quote, userId, address, checkoutKey, amount: quote.totalMinor / 100,
            paymentType: checkout ? 'Online' : 'COD',
            ...(checkout && {stripeSessionId: checkout.id, status: 'Awaiting payment',
                holdExpiresAt: new Date(checkout.expires_at * 1000)})
        }], {session})
        if (!checkout) await subtractCart(order, session)
        return order
    })
}

// The conditional transition makes repeated or concurrent webhook deliveries harmless.
export async function settleCheckout(checkout) {
    const paid = checkout.payment_status === 'paid'
    if (!paid && checkout.status !== 'expired') return
    return mongoose.connection.transaction(async session => {
        const order = await Order.findOneAndUpdate(
            {stripeSessionId: checkout.id, status: 'Awaiting payment', isPaid: false},
            {$set: {isPaid: paid, status: paid ? 'Order Placed' : 'Expired'}, $unset: {holdExpiresAt: 1}},
            {session, new:true})
        if (!order) return
        if (paid && (order.totalMinor !== checkout.amount_total || order.currency.toLowerCase() !== checkout.currency))
            throw new Error('Payment amount or currency mismatch')
        for (const line of order.items) {
            if (!line.tracked) continue
            const result = await Product.updateOne(
                {_id: line.product, reserved: {$gte: line.quantity}},
                moveStock(paid ? 0 : line.quantity, -line.quantity), {session})
            if (!result.modifiedCount) throw new Error('Stock reservation missing')
        }
        if (paid) await subtractCart(order, session)
    })
}

// Webhooks handle normal releases. Recheck overdue holds against Stripe on
// catalog refresh in case the event was missed. Never assume timeout means unpaid.
export async function reconcileHolds(retrieve) {
    const due = await Order.find({status:'Awaiting payment',holdExpiresAt:{$lte:new Date()}})
        .sort({holdExpiresAt:1}).limit(5).select('stripeSessionId').lean()
    await Promise.all(due.map(async order=>{
        const claim = await Order.updateOne({_id:order._id,status:'Awaiting payment',holdExpiresAt:{$lte:new Date()}},
            {holdExpiresAt:new Date(Date.now()+60000)})
        if (!claim.modifiedCount) return
        try {
            await settleCheckout(await retrieve(order.stripeSessionId))
        } catch (error) {
            console.error('Could not verify overdue checkout',error.message)
        }
    }))
}
