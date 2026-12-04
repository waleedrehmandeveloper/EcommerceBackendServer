import mongoose, { isValidObjectId } from 'mongoose'
import CartModel from '../models/cart.model.js'
import CancelOrderModel from '../models/cancelorder.model.js'
import OrderModel from '../models/order.model.js'
import ProductModel from '../models/product.model.js'

const cancellationReasons = [
    'ORDERED_BY_MISTAKE',
    'WRONG_SIZE_OR_COLOR',
    'WRONG_DELIVERY_ADDRESS',
    'NO_LONGER_NEEDED',
    'OTHER'
]


const createOrder = async (req, res) => {
    try {
        const userId = req.user.user_id

        const {
            fullName,
            phone,
            city,
            area,
            completeAddress,
            postalCode,
            paymentMethod
        } = req.body || {}

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({ message: 'Invalid user ID' })
        }

        // Fetch cart with product details
        const cart = await CartModel.findOne({ userId }).populate('items.productId')

        if (!cart || cart.items.length === 0) {
            return res.status(404).json({ message: 'Cart is empty' })
        }

        // Shipping address
        const shippingAddress = {
            fullName,
            phone,
            city,
            area,
            completeAddress,
            postalCode
        }

        // Prepare order items
        const orderItems = cart.items.map(item => {
            const product = item.productId

            return {
                productId: product._id,
                name: product.name,
                imagePath: product.imagePath,
                imageName: product.imageName,
                price: product.price,
                size: item.size,
                color: item.color,
                quantity: item.quantity
            }
        })

        // Calculate subtotal
        const subtotal = orderItems.reduce(
            (total, item) => total + (item.price * item.quantity),
            0
        )

        // Delivery charges
        const deliveryCharges = 0

        const totalAmount = subtotal + deliveryCharges

        // Create order
        const order = await OrderModel.create({
            userId,
            items: orderItems,
            shippingAddress,
            subtotal,
            deliveryCharges,
            totalAmount,
            paymentMethod
        })

        // Clear cart after successful order
        cart.items = []
        await cart.save()
        //         // Delete cart after successful order
        // await CartModel.findOneAndDelete({ userId })

        return res.status(201).json({
            message: 'Order created successfully',
            order
        })

    } catch (error) {

        if (error.name === 'ValidationError') {
            const errors = Object.fromEntries(
                Object.entries(error.errors).map(
                    ([field, validationError]) => [
                        field,
                        validationError.message
                    ]
                )
            )

            return res.status(400).json({
                message: 'Order validation failed',
                errors
            })
        }

        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid order data'
            })
        }

        console.error('Create order failed:', error)

        return res.status(500).json({
            message: 'Failed to create order'
        })
    }
}

const fetchMyOrders = async (req, res) => {
    try {
        const userId = req.user.user_id

        if (!mongoose.isValidObjectId(userId)) {
            return res.status(400).json({ message: 'Invalid user ID' })
        }

        const orders = await OrderModel.find({ userId }).sort({ createdAt: -1 })

        return res.status(200).json({ message: 'Orders fetched successfully', orders })
    } catch (error) {
        console.error('Fetch orders failed:', error)
        return res.status(500).json({ message: 'Failed to fetch orders' })
    }
}

const fetchOrderById = async (req, res) => {
    try {
        const { orderId } = req.params

        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({ message: 'Invalid order ID' })
        }

        const order = await OrderModel.findOne({
            _id: orderId,
            userId: req.user.user_id
        })

        if (!order) {
            return res.status(404).json({ message: 'Order not found' })
        }

        return res.status(200).json({ message: 'Order fetched successfully', order })
    } catch (error) {
        console.error('Fetch order failed:', error)
        return res.status(500).json({ message: 'Failed to fetch order' })
    }
}

const cancelOrder = async (req, res) => {
    try {
        const { reason, otherReason } = req.body || {}
        const { orderId } = req.params
        const userId = req.user.user_id

        if (!isValidObjectId(orderId)) {
            return res.status(400).json({ message: 'Invalid order ID' })
        }

        if (!cancellationReasons.includes(reason.trim())) {
            return res.status(400).json({ message: 'A valid cancellation reason is required' })
        }
        if (typeof reason !== 'string' || !cancellationReasons.includes(reason.trim())) {
            return res.status(400).json({ message: 'A valid cancellation reason is required' })
        }

        const trimmedOtherReason = typeof otherReason === 'string' ? otherReason.trim() : ''
        if (reason === 'OTHER' && !trimmedOtherReason) {
            return res.status(400).json({ message: 'Please provide an other reason' })
        }
        if (trimmedOtherReason.length > 500) {
            return res.status(400).json({ message: 'Other reason cannot exceed 500 characters' })
        }

        const order = await OrderModel.findOne({ _id: orderId, userId })

        
        if (!order) {
            return res.status(404).json({ message: 'Order not found' })
        }
        
        const order_orderid = order._id
        if (order.orderStatus === 'Cancelled') {
            return res.status(400).json({ message: 'Order is already cancelled' })
        }
        order.orderStatus = 'Cancelled'
        await order.save()

        console.log(order_orderid)
        const cancellation = await CancelOrderModel.create({
            orderId: order_orderid,
            userId,
            reason,
            otherReason: reason === 'OTHER' ? trimmedOtherReason : null
        })

        return res.status(200).json({
            message: 'Order cancelled successfully',
            order, cancellation
        })
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Cancellation validation failed',
                errors: Object.fromEntries(
                    Object.entries(error.errors).map(([field, validationError]) => [
                        field,
                        validationError.message
                    ])
                )
            })
        }

        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid cancellation data' })
        }

        console.error('Cancel order failed:', error)
        return res.status(500).json({ message: 'Failed to cancel order' })
    }
}

export default { createOrder, fetchMyOrders, fetchOrderById, cancelOrder }
