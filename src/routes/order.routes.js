import express from 'express'
import orderController from '../controllers/order.controller.js'
import authMiddleware from '../middlewares/auth.js'
import authRolesMiddleware from '../middlewares/roles.js'

const orderRouter = express.Router()

orderRouter.use(authMiddleware, authMiddleware, authRolesMiddleware('customer'), authRolesMiddleware('customer'))
orderRouter.post('/create-order', authMiddleware, authRolesMiddleware('customer'), orderController.createOrder)
orderRouter.post('/cancel-order/:orderId', authMiddleware, authRolesMiddleware('customer'), orderController.cancelOrder)
orderRouter.get('/my-orders', authMiddleware, authRolesMiddleware('customer'), orderController.fetchMyOrders)
orderRouter.get('/fetchorderbyid/:orderId', authMiddleware, authRolesMiddleware('customer'), orderController.fetchOrderById)


export default orderRouter
