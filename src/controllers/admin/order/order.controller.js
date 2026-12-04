import { isValidObjectId } from 'mongoose'
import OrderModel from '../../../models/order.model.js'

const nextOrderStatus = {
    Pending: 'Confirmed',
    Confirmed: 'Processing',
    Processing: 'Shipped',
    Shipped: 'Delivered'
}

// fetch all orders
const fetchAllOrders = async (req, res) => {
    try {
        const orders = await OrderModel.find().sort({ createdAt: -1 })
        return res.status(200).json({ message: 'Orders fetched successfully', orders })
    } catch (error) {
        console.error('Fetch all orders failed:', error)
        return res.status(500).json({ message: 'Failed to fetch orders' })
    }
}

// fetch orders by id
const fetchOrderById = async (req, res) => {
    try {
        const { orderId } = req.params

        if (!isValidObjectId(orderId)) {
            return res.status(400).json({ message: 'Invalid order ID' })
        }

        const order = await OrderModel.findById(orderId)

        if (!order) {
            return res.status(404).json({ message: 'Order not found' })
        }

        return res.status(200).json({ message: 'Order fetched successfully', order })
    } catch (error) {
        console.error('Fetch order failed:', error)
        return res.status(500).json({ message: 'Failed to fetch order' })
    }
}

// order status update
const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params
        const { orderStatus } = req.body || {}

        if (!isValidObjectId(orderId)) {
            return res.status(400).json({ message: 'Invalid order ID' })
        }

        const order = await OrderModel.findById(orderId)

        if (!order) {
            return res.status(404).json({ message: 'Order not found' })
        }

        const expectedStatus = nextOrderStatus[order.orderStatus]
        if (!expectedStatus) {
            return res.status(400).json({
                message: `Order status cannot be updated from ${order.orderStatus}`
            })
        }

        if (orderStatus !== expectedStatus) {
            return res.status(400).json({
                message: `Order status can only be updated to ${expectedStatus}`
            })
        }

        order.orderStatus = orderStatus
        await order.save()

        return res.status(200).json({
            message: 'Order status updated successfully',
            order
        })
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                message: 'Order status validation failed',
                errors: Object.fromEntries(
                    Object.entries(error.errors).map(([field, validationError]) => [
                        field,
                        validationError.message
                    ])
                )
            })
        }

        console.error('Update order status failed:', error)
        return res.status(500).json({ message: 'Failed to update order status' })
    }
}

// Example'
// Admin jab Confirmed bhejega, backend check karega:
// - DB ka current status Pending hai?
// - Admin ka bheja hua status Confirmed hai?
// - Kya Pending se Confirmed jana allowed hai?
// Agar haan, toh:
// order.orderStatus = orderStatus
// await order.save()

export default { fetchAllOrders, fetchOrderById, updateOrderStatus }