import categoryController from "../../../controllers/admin/category/category.controller.js"
import express from 'express'
import upload from "../../../middlewares/multer.js"
import authRolesMiddleware from "../../../middlewares/roles.js"
import authMiddleware from "../../../middlewares/auth.js"
const categoryRouter = express()
const categoryStatusRouter = express.Router()

// create category
categoryRouter.post('/createcategory', authMiddleware, authRolesMiddleware('customer'), upload.single('files'), categoryController.createCategory)
// fetched category
categoryRouter.get('/readcategory', authMiddleware, authRolesMiddleware('customer'), categoryController.fetchAllCategory)
// fetched single category
categoryRouter.get('/readsinglecategory/:id', authMiddleware, authRolesMiddleware('customer'), categoryController.fetchSingleCategory)
// update category
categoryRouter.patch('/updatecategory/:id', authMiddleware, authRolesMiddleware('customer'),upload.single('files'), categoryController.updateCategory)
// delete category
categoryRouter.delete('/deletecategory/:id', authMiddleware, authRolesMiddleware('customer'),upload.single('files'), categoryController.deleteCategory)

// Soon
// Function name	Method	Endpoint	Purpose
// updateCategoryStatus	PATCH	/admin/categories/:id/status	Category active/inactive
categoryStatusRouter.patch('/:id/status', authMiddleware, authRolesMiddleware('customer'), categoryController.updateCategoryStatus)

export { categoryStatusRouter }
export default categoryRouter