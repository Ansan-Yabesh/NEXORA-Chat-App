import expressAsyncHandler from 'express-async-handler'
import User from '../models/User.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { getIO } from '../config/socket.js'
import { uploadToCloudinary } from '../config/cloudinary.js'

// @desc    Get user by ID
// @route   GET /api/users/:id
export const getUserById = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password -otp -otpExpiry')
  if (!user) return errorResponse(res, 404, 'User not found')
  return successResponse(res, 200, 'User fetched', user)
})

// @desc    Search users
// @route   GET /api/users/search
export const searchUsers = expressAsyncHandler(async (req, res) => {
  const { q } = req.query
  if (!q) return successResponse(res, 200, 'Users fetched', [])

  const users = await User.find({
    username: { $regex: q, $options: 'i' },
    _id: { $ne: req.user._id },
    isBlocked: false,
  })
    .select('username profilePicture isOnline status')
    .limit(10)

  return successResponse(res, 200, 'Users fetched', users)
})

// @desc    Update profile
// @route   PUT /api/users/profile
export const updateProfile = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
  if (!user) return errorResponse(res, 404, 'User not found')

  const { username, bio } = req.body

  // Username check
  if (username && username.trim() !== user.username) {
    const exists = await User.findOne({
      username: username.trim(),
      _id: { $ne: user._id },
    })
    if (exists) return errorResponse(res, 400, 'Username already taken')
    user.username = username.trim()
  }

  if (bio !== undefined) user.bio = bio

  // Handle profilePicture upload
  if (req.files?.profilePicture?.[0]) {
    const file = req.files.profilePicture[0]
    console.log('Uploading profilePicture to Cloudinary...')

    const result = await uploadToCloudinary(file.buffer, {
      folder: 'nexora/profiles',
      public_id: `profile_${req.user._id}_${Date.now()}`,
      transformation: [
        { width: 400, height: 400, crop: 'fill', gravity: 'face' },
      ],
    })

    console.log('Cloudinary profilePicture URL:', result.secure_url)
    user.profilePicture = result.secure_url
  }

  // Handle coverPhoto upload
  if (req.files?.coverPhoto?.[0]) {
    const file = req.files.coverPhoto[0]
    console.log('Uploading coverPhoto to Cloudinary...')

    const result = await uploadToCloudinary(file.buffer, {
      folder: 'nexora/covers',
      public_id: `cover_${req.user._id}_${Date.now()}`,
      transformation: [
        { width: 1200, height: 400, crop: 'fill' },
      ],
    })

    console.log('Cloudinary coverPhoto URL:', result.secure_url)
    user.coverPhoto = result.secure_url
  }

  await user.save()

  console.log('Saved user profilePicture:', user.profilePicture)
  console.log('Saved user coverPhoto:', user.coverPhoto)

  const updated = await User.findById(user._id)
    .select('-password -otp -otpExpiry')

  return successResponse(res, 200, 'Profile updated', updated)
})

// @desc    Update custom status
// @route   PUT /api/users/status
export const updateStatus = expressAsyncHandler(async (req, res) => {
  const { status } = req.body
  if (!status) return errorResponse(res, 400, 'Status is required')

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { status },
    { new: true }
  ).select('-password -otp -otpExpiry')

  const io = getIO()
  io.emit('user_status_updated', { userId: req.user._id, status })

  return successResponse(res, 200, 'Status updated', user)
})

// @desc    Update online status
// @route   PUT /api/users/online
export const updateOnlineStatus = expressAsyncHandler(async (req, res) => {
  const { isOnline } = req.body

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { isOnline, lastSeen: isOnline ? undefined : Date.now() },
    { new: true }
  ).select('-password -otp -otpExpiry')

  const io = getIO()
  io.emit('user_online_updated', { userId: req.user._id, isOnline })

  return successResponse(res, 200, 'Online status updated', user)
})