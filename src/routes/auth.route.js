import authController from '../controllers/auth.controller.js'
import express from 'express'
import authMiddleware from '../middlewares/auth.js'
const userRouter = express.Router()

userRouter.post('/user-register', authController.registerUser)
userRouter.post('/user-verify-otp', authController.verifyOtp)
userRouter.post('/user-resend-otp', authController.resendOtp)
userRouter.post('/user-login', authController.loginUser)
userRouter.get('/user-refresh-token', authMiddleware, authController.refreshToken)
userRouter.get('/user-logout', authMiddleware, authController.logoutUser)
userRouter.get('/user-single-logout', authMiddleware, authController.singlelogoutUser)
userRouter.get('/getme',authMiddleware,authController.getme)

export default userRouter