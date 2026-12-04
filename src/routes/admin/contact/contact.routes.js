import express from 'express'
import authMiddleware from '../../../middlewares/auth.js'
import authRolesMiddleware from '../../../middlewares/roles.js'
import contactController from '../../../controllers/admin/contact/contact.controller.js'

const contactRouter = express.Router()

contactRouter.post('/contact-messages', contactController.submitcontacts)
contactRouter.get('/contact-messages', authMiddleware, authRolesMiddleware('customer'), contactController.fetchAllContactMessages)
contactRouter.get('/contact-messages/:id', authMiddleware, authRolesMiddleware('customer'), contactController.fetchContactMessageById)
contactRouter.patch('/contact-messages/:id/status', authMiddleware, authRolesMiddleware('admin'), contactController.updateContactMessageStatus)
contactRouter.delete('/contact-messages/:id', authMiddleware, authRolesMiddleware('admin'), contactController.deleteContactMessage)

export default contactRouter