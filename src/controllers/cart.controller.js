import mongoose from 'mongoose'
import CartModel from '../models/cart.model.js'

const addToCart = async (req, res) => {
    try {
        const { productId, size, color, quantity } = req.body || {}

        if (!mongoose.isValidObjectId(productId)) {
            return res.status(400).json({ message: 'Invalid product ID' })
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: 'Quantity must be a positive integer' })
        }

        const userId = req.user.user_id
        const newcart = await CartModel.create({
            userId,
            items: [{
                productId,
                size,
                color,
                quantity
            }]
        })

        await newcart.save()

        return res.status(200).json({ message: 'Product added to cart', newcart })
    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid cart data' })
        }

        if (error.name === 'ValidationError') {
            const errors = Object.fromEntries(
                Object.entries(error.errors).map(([field, validationError]) => [field, validationError.message])
            )
            return res.status(400).json({ message: 'Cart validation failed', errors })
        }

        console.error('Add to cart failed:', error)
        return res.status(500).json({ message: 'Failed to add product to cart' })
    }
}

// fetch cart
const fetchCart = async (req, res) => {
    try {
        const userId = req.user.user_id
        const cart = await CartModel.findOne({ userId }).populate('items.productId')

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' })
        }

        return res.status(200).json({ message: 'Cart fetched successfully', cart })
    } catch (error) {
        console.error('Fetch cart failed:', error)
        return res.status(500).json({ message: 'Failed to fetch cart' })
    }
}
// update cart items quantity size color
const updateCartItem = async (req, res) => {
    try {
        const { itemId } = req.params
        const { quantity, size, color } = req.body

        let hasUpdate = false

        if (!mongoose.isValidObjectId(itemId)) {
            return res.status(400).json({ message: 'Invalid item ID' })
        }

        const cart = await CartModel.findOne({
            userId: req.user.user_id,
        })

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' })
        }

        const item = cart.items.id(itemId)

        if (!item) {
            return res.status(404).json({ message: 'Cart item not found' })
        }

        if (quantity !== undefined) {
            if (!Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({ message: 'Invalid quantity' })
            }
            item.quantity = quantity
            hasUpdate = true
        }

        if (size !== undefined) {
            item.size = size
            hasUpdate = true
        }

        if (color !== undefined) {
            item.color = color
            hasUpdate = true
        }

        await cart.save()

        return res.status(200).json({
            message: 'Cart item updated successfully',
            cart
        })

    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.fromEntries(
                Object.entries(error.errors).map(([field, validationError]) => [field, validationError.message])
            )
            return res.status(400).json({ message: 'Cart validation failed', errors })
        }

        console.error('Update cart item failed:', error)
        return res.status(500).json({ message: 'Failed to update cart item' })
    }
}

const removeCartItem = async (req, res) => {
    try {
        const { cartId } = req.params

        if (!mongoose.isValidObjectId(cartId)) {
            return res.status(400).json({ message: 'Invalid cart ID' })
        }
        const cart = await CartModel.findOne({ _id: cartId, userId: req.user.user_id })

        if (!cart) {
            return res.status(404).json({ message: 'Cart not found' })
        }

        await cart.deleteOne()

        return res.status(200).json({ message: 'Cart item removed successfully', cart })
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.fromEntries(
                Object.entries(error.errors).map(([field, validationError]) => [field, validationError.message])
            )
            return res.status(400).json({ message: 'Cart validation failed', errors })
        }
        console.error('Remove cart item failed:', error)
        return res.status(500).json({ message: 'Failed to remove cart item' })
    }
}

const clearCart = async (req, res) => {
    try {
        const userId = req.user.user_id

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({ message: 'Invalid user ID' })
        }

        const result = await CartModel.deleteMany({ userId })

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Cart not found' })
        }

        return res.status(200).json({ message: 'Cart cleared successfully' ,result})
    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.fromEntries(
                Object.entries(error.errors).map(([field, validationError]) => [field, validationError.message])
            )
            return res.status(400).json({ message: 'Cart validation failed', errors })
        }
        console.error('Clear cart failed:', error)
        return res.status(500).json({ message: 'Failed to clear cart' })
    }
}

export default { addToCart, fetchCart, updateCartItem, removeCartItem, clearCart }
