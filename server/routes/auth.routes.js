import express from 'express'
import passport from 'passport'
import {
  register, verifyOTP, resendOTP, login,
  forgotPassword, verifyForgotOTP, resetPassword,
  getMe, logout, googleAuthCallback,
} from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

router.post('/register', register)
router.post('/verify-otp', verifyOTP)
router.post('/resend-otp', resendOTP)
router.post('/login', login)
router.get('/me', protect, getMe)
router.post('/logout', protect, logout)

// Forgot password flow
router.post('/forgot-password', forgotPassword)
router.post('/forgot-password/verify', verifyForgotOTP)
router.post('/reset-password', resetPassword)

// Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }))
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL}/login` }),
  googleAuthCallback
)

export default router