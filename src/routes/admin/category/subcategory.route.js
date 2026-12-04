import subCategoryController from "../../../controllers/admin/category/subcategory.controller.js";
import upload from "../../../middlewares/multer.js"
import authRolesMiddleware from "../../../middlewares/roles.js"
import authMiddleware from "../../../middlewares/auth.js"
import express from 'express'
const subCategoryRouter = express()

// create subcategory
subCategoryRouter.post('/createsubcategory', authMiddleware, authRolesMiddleware('customer'), upload.single('files'), subCategoryController.createSubCategory)
// readallcategory
subCategoryRouter.get('/readsubcategory', authMiddleware, authRolesMiddleware('customer'), upload.single('files'), subCategoryController.readAllSubCategory)
// fetchSubcategoriesByCategory
subCategoryRouter.get('/readsubcategorybycategory/:categoryId', authMiddleware, authRolesMiddleware('customer'), upload.single('files'), subCategoryController.readSubcategoriesByCategory)
// readSingleSubcategory
subCategoryRouter.get('/readsinglesubcategory/:id',authMiddleware,authRolesMiddleware('customer'),subCategoryController.readSingleSubCategory)
// update subcategory
subCategoryRouter.patch('/updatesubcategory/:id', authMiddleware, authRolesMiddleware('customer'), upload.single('files'), subCategoryController.updateSubCategory)
// update subcategory active status
subCategoryRouter.patch('/updatesubcategorystatus/:id', authMiddleware, authRolesMiddleware('customer'), subCategoryController.updateSubCategoryStatus)
// delete subcategory
subCategoryRouter.delete('/deletesubcategory/:id', authMiddleware, authRolesMiddleware('customer'), subCategoryController.deleteSubCategory)


export default subCategoryRouter