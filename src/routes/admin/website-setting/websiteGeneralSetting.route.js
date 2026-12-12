import express from 'express'
import websiteGeneralSettingController from '../../../controllers/admin/website-setting/websiteGeneralSetting.controller.js'
import authMiddleware from '../../../middlewares/auth.js'
import authRolesMiddleware from '../../../middlewares/roles.js'

const websiteGeneralSettingRouter = express.Router()

websiteGeneralSettingRouter.use(authMiddleware, authRolesMiddleware('customer'))
websiteGeneralSettingRouter.post('/website-setting/addgeneralinfo', websiteGeneralSettingController.createGeneralSetting)
websiteGeneralSettingRouter.get('/website-setting/general', websiteGeneralSettingController.fetchGeneralSetting)
websiteGeneralSettingRouter.patch('/website-setting/general/:id', websiteGeneralSettingController.updateGeneralSetting)

export default websiteGeneralSettingRouter