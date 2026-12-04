import express from 'express'
import stockController from '../../../controllers/admin/stock/stock.controller.js'
import authRolesMiddleware from '../../../middlewares/roles.js'
import authMiddleware from '../../../middlewares/auth.js'

const stockRouter = express.Router()

stockRouter.use(authMiddleware, authRolesMiddleware('customer'))
stockRouter.get('/products/:productId/stocks', stockController.fetchAllStocks)
stockRouter.patch('/products/:productId/manage-stock', stockController.managestock)
stockRouter.delete('/products/:productId/variants/:variantId', stockController.deleteStock)

export default stockRouter