import express from 'express'
import authMiddleware from '../../../middlewares/auth.js'
import authRolesMiddleware from '../../../middlewares/roles.js'
import contactController from '../../../controllers/admin/contact/contact.controller.js'

const contactRouter = express.Router()

contactRouter.use(authMiddleware, authRolesMiddleware('customer'))
contactRouter.post('/contact-messages', contactController.submitcontacts)
contactRouter.get('/contact-messages', contactController.fetchAllContactMessages)

export default contactRouter