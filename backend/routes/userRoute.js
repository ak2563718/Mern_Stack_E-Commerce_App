import express from 'express'
import rateLimit from 'express-rate-limit'
import { deleteUser,
           forgotPassword,
           login,
           logoutUser,
           refreshToken,
           resetPassword,
           signupUser,
           upateProfile, 
           updatePassword, 
           userInfo, 
           verifyEmail } from '../controllers/userController.js'
import { isAuthenticated } from '../middlewares/authMiddleware.js'

const router = express.Router()
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: "Too many requests from this IP, please try again after 15 minutes",
})

// complete auth routes
router.post('/signup',signupUser)
router.post('/login',login)
router.post('/refresh-token',refreshToken)
router.get('/logout',isAuthenticated,logoutUser)
router.post('/forgot-password',forgotPassword)
router.post('/verifyemail',verifyEmail)
router.post('/reset-password',resetPassword)

// User routes
router.get('/user',isAuthenticated,userInfo)
router.patch('/update-profile',isAuthenticated,upateProfile)
router.patch('/update-password',isAuthenticated,updatePassword)
router.delete('/delete-user',isAuthenticated,deleteUser)
export default router