import express from 'express'
import productController from '../../../controllers/admin/product/product.controller.js'
import upload from "../../../middlewares/multer.js"
import authRolesMiddleware from "../../../middlewares/roles.js"
import authMiddleware from "../../../middlewares/auth.js"

const productRouter = express.Router()

// create product
productRouter.post('/createproduct', authMiddleware, authRolesMiddleware('customer'), upload.array('files'), productController.createProduct)
// readallproduct
productRouter.get('/readallproducts', authMiddleware, authRolesMiddleware('customer'), productController.readAllProduct)
// fetch single product
productRouter.get('/readsingleproduct/:id', authMiddleware, authRolesMiddleware('customer'), productController.fetchSingleProduct)
// fetch products by category
productRouter.get('/readproductsbycategory/:categoryId', authMiddleware, authRolesMiddleware('customer'), productController.fetchProductsByCategory)
// fetch products by subcategory
productRouter.get('/readproductsbysubcategory/:subcategoryId', authMiddleware, authRolesMiddleware('customer'), productController.fetchProductsBySubcategory)
// update product
productRouter.patch('/updateproduct/:id', authMiddleware, authRolesMiddleware('customer'), upload.array('files'), productController.updateProduct)
// delete product
productRouter.delete('/deleteproduct/:id', authMiddleware, authRolesMiddleware('customer'), productController.deleteProduct)
// update product active status
productRouter.patch('/updateproductstatus/:id', authMiddleware, authRolesMiddleware('customer'), productController.updateProductStatus)

export default productRouter
