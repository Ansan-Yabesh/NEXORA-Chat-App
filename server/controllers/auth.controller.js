import expressAsyncHandler from 'express-async-handler'
import crypto from 'crypto'
import User from '../models/User.js'
import { generateToken } from '../utils/generateToken.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { sendOTPEmail } from '../utils/sendOTPEmail.js'

// Generate 6 digit OTP
const generateOTP = () => crypto.randomInt(100000, 999999).toString()

// @desc    Register user — sends OTP
// @route   POST /api/auth/register
export const register = expressAsyncHandler(async (req, res) => {
  const { username, email, password } = req.body

  if (!username || !email || !password)
    return errorResponse(res, 400, 'All fields are required')

  const userExists = await User.findOne({ $or: [{ email }, { username }] })
  if (userExists)
    return errorResponse(res, 400, 'Username or Email already exists')

  const otp = generateOTP()
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000)

  await User.create({
    username,
    email,
    password,
    otp,
    otpExpiry,
    isVerified: false,
  })

  await sendOTPEmail(email, otp, 'verify')

  return successResponse(res, 201, 'OTP sent to your email', { email })
})

// @desc    Verify registration OTP
// @route   POST /api/auth/verify-otp
export const verifyOTP = expressAsyncHandler(async (req, res) => {
  const { email, otp } = req.body

  if (!email || !otp)
    return errorResponse(res, 400, 'Email and OTP are required')

  const user = await User.findOne({ email })
  if (!user) return errorResponse(res, 404, 'User not found')
  if (user.isVerified) return errorResponse(res, 400, 'Already verified')
  if (user.otp !== otp) return errorResponse(res, 400, 'Invalid OTP')
  if (new Date(user.otpExpiry) < new Date())
    return errorResponse(res, 400, 'OTP expired. Please request a new one')

  user.isVerified = true
  user.otp = null
  user.otpExpiry = null
  await user.save()

  return successResponse(res, 200, 'Email verified successfully', {
    _id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    profilePicture: user.profilePicture,
    coverPhoto: user.coverPhoto,
    status: user.status,
    token: generateToken(user._id, user.role),
  })
})

// @desc    Resend registration OTP
// @route   POST /api/auth/resend-otp
export const resendOTP = expressAsyncHandler(async (req, res) => {
  const { email } = req.body

  if (!email) return errorResponse(res, 400, 'Email is required')

  const user = await User.findOne({ email })
  if (!user) return errorResponse(res, 404, 'User not found')
  if (user.isVerified) return errorResponse(res, 400, 'Already verified')

  const otp = generateOTP()
  user.otp = otp
  user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000)
  await user.save()

  await sendOTPEmail(email, otp, 'verify')

  return successResponse(res, 200, 'OTP resent successfully')
})

// @desc    Login user
// @route   POST /api/auth/login
export const login = expressAsyncHandler(async (req, res) => {
  const { email, password } = req.body

  if (!email || !password)
    return errorResponse(res, 400, 'All fields are required')

  const user = await User.findOne({ email })
  if (!user) return errorResponse(res, 401, 'Invalid credentials')

  if (!user.isVerified)
    return errorResponse(res, 403, 'Please verify your email first')

  if (user.isBlocked)
    return errorResponse(res, 403, 'Your account has been blocked')

  const isMatch = await user.matchPassword(password)
  if (!isMatch) return errorResponse(res, 401, 'Invalid credentials')

  user.isOnline = true
  await user.save()

  return successResponse(res, 200, 'Login successful', {
    _id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    profilePicture: user.profilePicture,
    coverPhoto: user.coverPhoto,
    status: user.status,
    token: generateToken(user._id, user.role),
  })
})

// @desc    Forgot Password — send OTP to email
// @route   POST /api/auth/forgot-password
export const forgotPassword = expressAsyncHandler(async (req, res) => {
  const { email } = req.body

  if (!email) return errorResponse(res, 400, 'Email is required')

  const user = await User.findOne({ email })

  // Always return success to prevent email enumeration
  if (!user) {
    return successResponse(
      res, 200,
      'If this email is registered, an OTP has been sent'
    )
  }

  if (user.isBlocked)
    return errorResponse(res, 403, 'Your account has been blocked')

  const otp = generateOTP()
  user.otp = otp
  user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000)
  await user.save()

  await sendOTPEmail(email, otp, 'reset')

  return successResponse(res, 200, 'OTP sent to your email', { email })
})

// @desc    Verify forgot password OTP
// @route   POST /api/auth/forgot-password/verify
export const verifyForgotOTP = expressAsyncHandler(async (req, res) => {
  const { email, otp } = req.body

  if (!email || !otp)
    return errorResponse(res, 400, 'Email and OTP are required')

  const user = await User.findOne({ email })
  if (!user) return errorResponse(res, 404, 'User not found')

  if (user.otp !== otp)
    return errorResponse(res, 400, 'Invalid OTP')

  if (new Date(user.otpExpiry) < new Date())
    return errorResponse(res, 400, 'OTP expired. Please request a new one')

  // Generate a secure reset token
  const resetToken = crypto.randomBytes(32).toString('hex')

  user.otp = null
  user.otpExpiry = null
  user.passwordResetToken = resetToken
  user.passwordResetExpiry = new Date(Date.now() + 15 * 60 * 1000) // 15 mins
  await user.save()

  return successResponse(res, 200, 'OTP verified successfully', {
    resetToken,
    email,
  })
})

// @desc    Reset Password using reset token
// @route   POST /api/auth/reset-password
export const resetPassword = expressAsyncHandler(async (req, res) => {
  const { email, resetToken, newPassword } = req.body

  if (!email || !resetToken || !newPassword)
    return errorResponse(res, 400, 'All fields are required')

  if (newPassword.length < 6)
    return errorResponse(res, 400, 'Password must be at least 6 characters')

  const user = await User.findOne({
    email,
    passwordResetToken: resetToken,
    passwordResetExpiry: { $gt: new Date() },
  })

  if (!user)
    return errorResponse(res, 400, 'Invalid or expired reset token. Please try again')

  user.password = newPassword
  user.passwordResetToken = null
  user.passwordResetExpiry = null
  await user.save()

  return successResponse(res, 200, 'Password reset successfully. Please login with your new password')
})

// @desc    Google OAuth callback
// @route   GET /api/auth/google/callback
export const googleAuthCallback = expressAsyncHandler(async (req, res) => {
  const user = req.user

  if (!user) {
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
    return res.redirect(`${clientUrl}/login?error=google_auth_failed`)
  }

  user.isOnline = true
  await user.save()

  const token = generateToken(user._id, user.role)

  const userData = encodeURIComponent(JSON.stringify({
    _id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    profilePicture: user.profilePicture,
    coverPhoto: user.coverPhoto,
    status: user.status,
    token,
  }))

  // ✅ Use CLIENT_URL from env — safe redirect
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173'
  return res.redirect(`${clientUrl}/oauth-success?data=${userData}`)
})

// @desc    Get current logged in user
// @route   GET /api/auth/me
export const getMe = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password -otp -otpExpiry -passwordResetToken -passwordResetExpiry')

  if (!user) return errorResponse(res, 404, 'User not found')

  return successResponse(res, 200, 'User fetched', user)
})

// @desc    Logout user
// @route   POST /api/auth/logout
export const logout = expressAsyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, {
    isOnline: false,
    lastSeen: new Date(),
  })

  return successResponse(res, 200, 'Logged out successfully')
})