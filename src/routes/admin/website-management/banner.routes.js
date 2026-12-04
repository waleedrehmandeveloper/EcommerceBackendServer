import express from 'express'
import bannerController from '../../../controllers/admin/website-management/banner.controller.js'
import authMiddleware from '../../../middlewares/auth.js'
import upload from '../../../middlewares/multer.js'
import authRolesMiddleware from '../../../middlewares/roles.js'

const bannerRouter = express.Router()

bannerRouter.post('/website-management/addbanner', authMiddleware, authRolesMiddleware('customer'), upload.single('files'), bannerController.addBanner)
bannerRouter.get('/website-management/banners', authMiddleware, authRolesMiddleware('customer'), bannerController.fetchAllBanners)
bannerRouter.get('/website-management/banners/:id', authMiddleware, authRolesMiddleware('customer'), bannerController.fetchSingleBanner)
bannerRouter.patch('/website-management/banners/:id', authMiddleware, authRolesMiddleware('customer'), upload.single('files'), bannerController.updateBanner)
bannerRouter.patch('/website-management/banners/:id/status', authMiddleware, authRolesMiddleware('customer'), bannerController.updateBannerStatus)
bannerRouter.delete('/website-management/banners/:id', authMiddleware, authRolesMiddleware('customer'), bannerController.deleteBanner)

export default bannerRouter