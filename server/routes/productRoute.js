import express from 'express'
import {upload} from '../configs/multer.js'
import authSeller from '../middlewares/authSeller.js'
import authUser from '../middlewares/authUser.js'
import {addProduct,editProduct,productById,productList} from '../controllers/productController.js'
import {reviews,reviewAccess,saveReview} from '../controllers/reviewController.js'

const productRouter = express.Router()
productRouter.post('/add',authSeller,upload.array('images',4),addProduct)
productRouter.post('/edit',authSeller,editProduct)
productRouter.get('/list',productList)
productRouter.get('/id',productById)
productRouter.get('/:id/reviews',reviews)
productRouter.get('/:id/reviews/mine',authUser,reviewAccess)
productRouter.post('/:id/reviews',authUser,saveReview)

export default productRouter
