import expressAsyncHandler from 'express-async-handler'
import User from '../models/User.js'
import Community from '../models/Community.js'
import Message from '../models/Message.js'
import DirectMessage from '../models/DirectMessage.js'
import Notification from '../models/Notification.js'
import Channel from '../models/Channel.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { getIO } from '../config/socket.js'

// Helper — emit updated stats to admin room
const emitStatsUpdate = async () => {
  try {
    const io = getIO()
    const [totalUsers, totalCommunities, totalMessages, onlineUsers, blockedUsers] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        Community.countDocuments(),
        Message.countDocuments({ isDeleted: false }),
        User.countDocuments({ isOnline: true }),
        User.countDocuments({ isBlocked: true }),
      ])

    io.to('admin_room').emit('stats_update', {
      totalUsers,
      totalCommunities,
      totalMessages,
      onlineUsers,
      blockedUsers,
    })
  } catch (_) {}
}

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
export const getStats = expressAsyncHandler(async (req, res) => {
  const now = new Date()
  const todayStart = new Date(now.setHours(0, 0, 0, 0))
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)

  const [
    totalUsers,
    totalCommunities,
    totalMessages,
    totalDMs,
    newUsersToday,
    newUsersThisWeek,
    onlineUsers,
    blockedUsers,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Community.countDocuments(),
    Message.countDocuments({ isDeleted: false }),
    DirectMessage.countDocuments({ isDeleted: false }),
    User.countDocuments({ createdAt: { $gte: todayStart } }),
    User.countDocuments({ createdAt: { $gte: weekStart } }),
    User.countDocuments({ isOnline: true }),
    User.countDocuments({ isBlocked: true }),
  ])

  const topCommunities = await Community.find()
    .sort({ memberCount: -1 })
    .limit(5)
    .select('name avatar memberCount')
    .lean()

  const recentUsers = await User.find({ role: 'user' })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('username email profilePicture createdAt isOnline')
    .lean()

  const messageActivity = await Message.aggregate([
    { $match: { createdAt: { $gte: weekStart }, isDeleted: false } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ])

  return successResponse(res, 200, 'Stats fetched', {
    totalUsers,
    totalCommunities,
    totalMessages,
    totalDMs,
    newUsersToday,
    newUsersThisWeek,
    onlineUsers,
    blockedUsers,
    topCommunities,
    recentUsers,
    messageActivity,
  })
})

// @desc    Get all users
// @route   GET /api/admin/users
export const getAllUsers = expressAsyncHandler(async (req, res) => {
  const { search, filter, page = 1, limit = 15 } = req.query

  const query = { role: 'user' }
  if (search) {
    query.$or = [
      { username: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ]
  }
  if (filter === 'online') query.isOnline = true
  if (filter === 'blocked') query.isBlocked = true
  if (filter === 'verified') query.isVerified = true

  const total = await User.countDocuments(query)
  const users = await User.find(query)
    .select('-password -otp -otpExpiry -passwordResetToken -passwordResetExpiry')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean()

  return successResponse(res, 200, 'Users fetched', {
    users,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit),
  })
})

// @desc    Get single user details
// @route   GET /api/admin/users/:id
export const getUserDetails = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .select('-password -otp -otpExpiry -passwordResetToken -passwordResetExpiry')
    .populate('communities', 'name avatar memberCount')

  if (!user) return errorResponse(res, 404, 'User not found')

  const messageCount = await Message.countDocuments({ sender: user._id, isDeleted: false })
  const dmCount = await DirectMessage.countDocuments({ sender: user._id, isDeleted: false })

  return successResponse(res, 200, 'User details fetched', {
    ...user.toObject(),
    messageCount,
    dmCount,
  })
})

// @desc    Block user
// @route   PUT /api/admin/users/:id/block
export const blockUser = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) return errorResponse(res, 404, 'User not found')
  if (user.role === 'admin') return errorResponse(res, 403, 'Cannot block admin')

  user.isBlocked = true
  user.isOnline = false
  await user.save()

  const io = getIO()
  io.to(user._id.toString()).emit('force_logout', {
    message: 'Your account has been blocked by admin.',
  })

  // Update admin dashboard in real-time
  await emitStatsUpdate()

  return successResponse(res, 200, 'User blocked successfully')
})

// @desc    Unblock user
// @route   PUT /api/admin/users/:id/unblock
export const unblockUser = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) return errorResponse(res, 404, 'User not found')

  user.isBlocked = false
  await user.save()

  const io = getIO()
  io.to(user._id.toString()).emit('account_unblocked', {
    message: 'Your account has been unblocked.',
  })

  await emitStatsUpdate()

  return successResponse(res, 200, 'User unblocked successfully')
})

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
export const deleteUser = expressAsyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) return errorResponse(res, 404, 'User not found')
  if (user.role === 'admin') return errorResponse(res, 403, 'Cannot delete admin')

  await Community.updateMany(
    { members: user._id },
    { $pull: { members: user._id }, $inc: { memberCount: -1 } }
  )

  await Message.deleteMany({ sender: user._id })
  await DirectMessage.deleteMany({
    $or: [{ sender: user._id }, { receiver: user._id }],
  })
  await Notification.deleteMany({
    $or: [{ sender: user._id }, { recipient: user._id }],
  })

  const io = getIO()
  io.to(user._id.toString()).emit('force_logout', {
    message: 'Your account has been deleted.',
  })

  await User.findByIdAndDelete(req.params.id)

  await emitStatsUpdate()

  return successResponse(res, 200, 'User deleted successfully')
})

// @desc    Get all messages
// @route   GET /api/admin/messages
export const getAllMessages = expressAsyncHandler(async (req, res) => {
  const { search, communityId, page = 1, limit = 20 } = req.query

  const query = { isDeleted: false }
  if (communityId) query.community = communityId
  if (search) query.text = { $regex: search, $options: 'i' }

  const total = await Message.countDocuments(query)
  const messages = await Message.find(query)
    .populate('sender', 'username profilePicture')
    .populate('channel', 'name')
    .populate('community', 'name avatar')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean()

  return successResponse(res, 200, 'Messages fetched', {
    messages,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit),
  })
})

// @desc    Delete message (admin)
// @route   DELETE /api/admin/messages/:id
export const adminDeleteMessage = expressAsyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id)
  if (!message) return errorResponse(res, 404, 'Message not found')

  message.isDeleted = true
  message.text = 'This message was deleted by admin'
  await message.save()

  const io = getIO()
  io.to(message.channel.toString()).emit('message_deleted', {
    messageId: message._id,
    channelId: message.channel,
  })

  await emitStatsUpdate()

  return successResponse(res, 200, 'Message deleted')
})

// @desc    Get all communities
// @route   GET /api/admin/communities
export const getAllCommunities = expressAsyncHandler(async (req, res) => {
  const { search, page = 1, limit = 15 } = req.query

  const query = {}
  if (search) query.name = { $regex: search, $options: 'i' }

  const total = await Community.countDocuments(query)
  const communities = await Community.find(query)
    .populate('owner', 'username profilePicture email')
    .sort({ memberCount: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean()

  return successResponse(res, 200, 'Communities fetched', {
    communities,
    total,
    page: Number(page),
    totalPages: Math.ceil(total / limit),
  })
})

// @desc    Delete community (admin)
// @route   DELETE /api/admin/communities/:id
export const adminDeleteCommunity = expressAsyncHandler(async (req, res) => {
  const community = await Community.findById(req.params.id)
  if (!community) return errorResponse(res, 404, 'Community not found')

  await User.updateMany(
    { communities: community._id },
    { $pull: { communities: community._id } }
  )
  await Channel.deleteMany({ community: community._id })
  await Message.deleteMany({ community: community._id })
  await Community.findByIdAndDelete(req.params.id)

  await emitStatsUpdate()

  return successResponse(res, 200, 'Community deleted')
})

// @desc    Admin send DM to any user
// @route   POST /api/admin/dm/:userId
export const adminSendDM = expressAsyncHandler(async (req, res) => {
  const { text } = req.body
  const receiverId = req.params.userId

  if (!text?.trim()) return errorResponse(res, 400, 'Message cannot be empty')

  const receiver = await User.findById(receiverId)
  if (!receiver) return errorResponse(res, 404, 'User not found')

  const getConversationId = (id1, id2) =>
    [id1.toString(), id2.toString()].sort().join('_')

  const conversationId = getConversationId(req.user._id, receiverId)

  const message = await DirectMessage.create({
    text: text.trim(),
    sender: req.user._id,
    receiver: receiverId,
    conversationId,
  })

  const populated = await DirectMessage.findById(message._id)
    .populate('sender', 'username profilePicture')
    .populate('receiver', 'username profilePicture')

  const io = getIO()
  io.to(receiverId.toString()).emit('new_dm', populated)
  io.to(req.user._id.toString()).emit('new_dm', populated)

  const notification = await Notification.create({
    recipient: receiverId,
    sender: req.user._id,
    type: 'dm',
    message: `Admin sent you a message: "${text.slice(0, 60)}${text.length > 60 ? '...' : ''}"`,
  })

  const populatedNotif = await Notification.findById(notification._id)
    .populate('sender', 'username profilePicture')

  io.to(receiverId.toString()).emit('new_notification', populatedNotif)

  return successResponse(res, 201, 'DM sent', populated)
})