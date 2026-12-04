import express from 'express'
import cartController from '../controllers/cart.controller.js'
import authMiddleware from '../middlewares/auth.js'
import authRolesMiddleware from '../middlewares/roles.js'

const cartRouter = express.Router()

cartRouter.get('/fetch-cart', authMiddleware, authRolesMiddleware('customer'), cartController.fetchCart)
cartRouter.patch('/update-cart-item/:itemId', authMiddleware, authRolesMiddleware('customer'), cartController.updateCartItem)
cartRouter.delete('/remove-cart-item/:cartId', authMiddleware, authRolesMiddleware('customer'), cartController.removeCartItem)
cartRouter.delete('/clear-cart/:userId', authMiddleware, authRolesMiddleware('customer'), cartController.clearCart)
cartRouter.post('/add-to-cart', authMiddleware, authRolesMiddleware('customer'), cartController.addToCart)

export default cartRouter
