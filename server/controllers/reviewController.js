import Order from '../models/Order.js'
import Review from '../models/Review.js'

const purchase = (userId, product) => Order.findOne({
    userId, 'items.product':product, status:'Delivered', isPaid:true
}).select('_id').lean()

export async function reviews(req,res) {
    try {
        const product = req.params.id
        const rows = await Review.find({product}).select('rating comment updatedAt').sort({updatedAt:-1})
        res.json({success:true, reviews:rows})
    } catch (error) { res.json({success:false,message:error.message}) }
}

export async function reviewAccess(req,res) {
    try {
        const {userId} = req.body
        const product = req.params.id
        const eligible = Boolean(await purchase(userId, product))
        const review = eligible ? await Review.findOne({userId,product}).select('rating comment') : null
        res.json({success:true,eligible,review})
    } catch (error) { res.json({success:false,message:error.message}) }
}

export async function saveReview(req,res) {
    try {
        const {userId, rating, comment = ''} = req.body
        const product = req.params.id
        if (!Number.isInteger(rating) || rating < 1 || rating > 5 || typeof comment !== 'string' || comment.length > 1000)
            throw new Error('Choose 1–5 stars and use up to 1,000 characters')
        const order = await purchase(userId,product)
        if (!order) throw new Error('You can review this product after delivery')
        await Review.findOneAndUpdate({userId,product},
            {$set:{rating,comment:comment.trim(),orderId:order._id}}, {upsert:true,runValidators:true})
        res.json({success:true})
    } catch (error) {
        res.json({success:false,message:error.code === 11000 ? 'Refresh to edit your review' : error.message})
    }
}
