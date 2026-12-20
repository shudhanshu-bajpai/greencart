import mongoose from 'mongoose'

const schema = new mongoose.Schema({
    userId: {type:String, required:true},
    product: {type:String, required:true},
    orderId: {type:String, required:true},
    rating: {type:Number, min:1, max:5, validate:Number.isInteger, required:true},
    comment: {type:String, trim:true, maxlength:1000, default:''}
}, {timestamps:true})

schema.index({product:1, userId:1}, {unique:true})
export default mongoose.models.review || mongoose.model('review',schema)
