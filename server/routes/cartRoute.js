import {planGuest,planPersonal} from '../controllers/planController.js'
import express from "express"
import authUser from "../middlewares/authUser.js";
import { updateCart } from "../controllers/cartController.js";


const cartRouter = express.Router();

cartRouter.post('/plan', planGuest)
cartRouter.post('/plan/mine', authUser, planPersonal)
cartRouter.post('/update', authUser, updateCart)

export default cartRouter;