import express from 'express';
import authUser from '../middlewares/authUser.js';
import { getQuote, syncCheckout, markDelivered, getAllOrders, getUserOrders, placeOrderCOD, placeOrderStripe } from '../controllers/orderController.js';
import authSeller from '../middlewares/authSeller.js';

const orderRouter = express.Router();

orderRouter.post('/quote', getQuote)
orderRouter.post('/sync', authUser, syncCheckout)
orderRouter.post('/deliver', authSeller, markDelivered)
orderRouter.post('/cod', authUser, placeOrderCOD)
orderRouter.get('/user', authUser, getUserOrders)
orderRouter.get('/seller', authSeller, getAllOrders)
orderRouter.post('/stripe', authUser, placeOrderStripe)

export default orderRouter;