import mongoose from 'mongoose'
import { minorUnits } from '../services/pricing.js'

const money = {type: Number, required: true, validate: value => minorUnits(value) > 0}
const count = {type: Number, min: 0, max: 1000000, validate: Number.isSafeInteger}

const productSchema = new mongoose.Schema({
    name: {type: String, trim: true, required: true, maxlength: 100},
    description: [String],
    price: money,
    offerPrice: money,
    image: [String],
    category: {type: String, required: true, trim: true},
    brand: {type: String, trim: true, maxlength: 80},
    packSize: {type: Number, min: 0.001, max: 1000000},
    unit: {type: String, enum: ['g', 'kg', 'ml', 'L', 'pcs']},
    // stock is available to sell. reserved is held separately for Stripe.
    stock: count,
    reserved: {...count, default: 0},
    lowStockThreshold: {...count, default: 5},
    inStock: {type: Boolean, default: true}
}, { timestamps: true })

productSchema.pre('validate', function () {
    if (this.offerPrice > this.price) this.invalidate('offerPrice', 'Selling price exceeds list price')
    if (this.unit === 'pcs' && !Number.isInteger(this.packSize)) this.invalidate('packSize', 'Pieces must be whole')
    if (this.stock != null) this.inStock = this.stock > 0
})

export default mongoose.models.product || mongoose.model('product', productSchema)
