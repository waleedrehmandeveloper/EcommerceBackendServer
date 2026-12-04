import express from 'express'
import orderController from '../../../controllers/admin/order/order.controller.js'
import authMiddleware from '../../../middlewares/auth.js'
import authRolesMiddleware from '../../../middlewares/roles.js'

const orderRouter = express.Router()

orderRouter.use(authMiddleware, authRolesMiddleware('customer'))
orderRouter.get('/orders', orderController.fetchAllOrders)
orderRouter.get('/orders/:orderId', orderController.fetchOrderById)
orderRouter.patch('/ordersstatus/:orderId/status', orderController.updateOrderStatus)

export default orderRouter