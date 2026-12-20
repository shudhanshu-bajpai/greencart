import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
    userId: {type: String, required: true, ref: 'user'},
    items: [{
        product: {type: String, required: true, ref: 'product'},
        quantity: {type: Number, required: true, min: 1, validate: Number.isInteger},
        name: String, image: String, brand: String, packSize: Number, unit: String,
        unitMinor: Number, tracked: Boolean
    }],
    // Keep amount for existing receipts. All new payment arithmetic uses minor units.
    amount: {type: Number, required: true},
    currency: String, subtotalMinor: Number, taxMinor: Number, totalMinor: Number,
    address: {type: String, required: true, ref: 'address'},
    status: {type: String, default: 'Order Placed'},
    paymentType: {type: String, required: true},
    isPaid: {type: Boolean, required: true, default: false},
    checkoutKey: {type: String, unique: true, sparse: true},
    stripeSessionId: {type: String, unique: true, sparse: true},
    holdExpiresAt: Date,
    deliveredAt: Date
}, { timestamps: true })

orderSchema.index({userId: 1, 'items.product': 1, status: 1})
orderSchema.index({status: 1, holdExpiresAt: 1})
export default mongoose.models.order || mongoose.model('order', orderSchema)
