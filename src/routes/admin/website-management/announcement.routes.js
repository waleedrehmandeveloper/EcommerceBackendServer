import express from 'express'
import announcementController from '../../../controllers/admin/website-management/announcement.controller.js'
import authMiddleware from '../../../middlewares/auth.js'
import authRolesMiddleware from '../../../middlewares/roles.js'

const announcementRouter = express.Router()

announcementRouter.use(authMiddleware, authRolesMiddleware('customer'))
announcementRouter.post('/website-management/addannouncement', announcementController.addAnnouncement)
announcementRouter.get('/website-management/announcements', announcementController.getActiveAnnouncements)
announcementRouter.get('/website-management/announcements/:id', announcementController.fetchSingleAnnouncement)
announcementRouter.patch('/website-management/announcements/:id', announcementController.updateAnnouncement)
announcementRouter.delete('/website-management/announcements/:id', announcementController.deleteAnnouncement)
announcementRouter.patch('/website-management/announcements/:id/status', announcementController.updateAnnouncementStatus)

export default announcementRouter