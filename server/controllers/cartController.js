import {validateItems} from '../services/pricing.js'
import User from "../models/User.js"

// Update User CartData : /api/cart/update

export const updateCart = async (req, res)=>{
    try {
        const { userId, cartItems } = req.body     
        if (!cartItems || typeof cartItems!=='object' || Array.isArray(cartItems)) throw new Error('Invalid cart')
        const items = Object.entries(cartItems).map(([product,quantity])=>({product,quantity}))
        if (items.length) validateItems(items)
        await User.findByIdAndUpdate(userId, {cartItems})
        res.json({ success: true, message: "Cart Updated" })

    } catch (error) {
        console.log(error.message)
        res.json({ success: false, message: error.message })
    }
}