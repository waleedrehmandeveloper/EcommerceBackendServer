import express from 'express'
import websitebrandingController from '../../../controllers/admin/website-setting/websitebranding.controller.js'
import authMiddleware from '../../../middlewares/auth.js'
import upload from '../../../middlewares/multer.js'
import authRolesMiddleware from '../../../middlewares/roles.js'

const websiteBrandingRouter = express.Router()

websiteBrandingRouter.use(authMiddleware, authRolesMiddleware('customer'))
websiteBrandingRouter.post('/website-setting/addlogo', upload.fields([
    { name: 'headerLogoFile', maxCount: 1 },
    { name: 'footerLogoFile', maxCount: 1 },
    { name: 'faviconFile', maxCount: 1 }
]), websitebrandingController.addLogo)
websiteBrandingRouter.get('/website-setting/alllogos', websitebrandingController.fetchAllLogo)
websiteBrandingRouter.delete('/website-setting/deletelogo/:type/id/:logoId', websitebrandingController.deleteLogo)

export default websiteBrandingRouter