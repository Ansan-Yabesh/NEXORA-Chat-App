import expressAsyncHandler from 'express-async-handler'
import mongoose from 'mongoose'
import DirectMessage from '../models/DirectMessage.js'
import User from '../models/User.js'
import Notification from '../models/Notification.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { getIO } from '../config/socket.js'

const getConversationId = (id1, id2) => {
  return [id1.toString(), id2.toString()].sort().join('_')
}

// @desc    Get all DM conversations
// @route   GET /api/dm/conversations
export const getConversations = expressAsyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id)

  const conversations = await DirectMessage.aggregate([
    {
      $match: {
        $or: [{ sender: userId }, { receiver: userId }],
      },
    },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: '$conversationId',
        lastMessage: { $first: '$$ROOT' },
        unreadCount: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$receiver', userId] },
                  { $eq: ['$isRead', false] },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
    { $sort: { 'lastMessage.createdAt': -1 } },
  ])

  const populated = await Promise.all(
    conversations.map(async (conv) => {
      const senderId = conv.lastMessage.sender.toString()
      const receiverId = conv.lastMessage.receiver.toString()
      const myId = req.user._id.toString()
      const otherId = senderId === myId ? receiverId : senderId

      const otherUser = await User.findById(otherId)
        .select('username profilePicture isOnline status lastSeen')

      if (!otherUser) return null

      return {
        conversationId: conv._id,
        otherUser,
        lastMessage: {
          ...conv.lastMessage,
          text: conv.lastMessage.isDeleted
            ? 'Message deleted'
            : conv.lastMessage.text,
        },
        unreadCount: conv.unreadCount,
      }
    })
  )

  return successResponse(res, 200, 'Conversations fetched', populated.filter(Boolean))
})

// @desc    Get messages between two users
// @route   GET /api/dm/:userId
export const getDMMessages = expressAsyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query
  const otherUserId = req.params.userId
  const conversationId = getConversationId(req.user._id, otherUserId)

  const messages = await DirectMessage.find({
    conversationId,
    isDeleted: false,
  })
    .populate('sender', 'username profilePicture isOnline')
    .populate('receiver', 'username profilePicture isOnline')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean()

  return successResponse(res, 200, 'DM messages fetched', messages.reverse())
})

// @desc    Mark DM conversation as read
// @route   PUT /api/dm/:userId/read
export const markDMAsRead = expressAsyncHandler(async (req, res) => {
  const otherUserId = req.params.userId
  const conversationId = getConversationId(req.user._id, otherUserId)
  const myId = req.user._id.toString()

  // Count unread before updating
  const unreadCount = await DirectMessage.countDocuments({
    conversationId,
    receiver: req.user._id,
    isRead: false,
  })

  if (unreadCount === 0) {
    return successResponse(res, 200, 'No unread messages', { unreadCount: 0 })
  }

  // Mark all as read in DB
  await DirectMessage.updateMany(
    {
      conversationId,
      receiver: req.user._id,
      isRead: false,
    },
    { isRead: true }
  )

  // Emit to both users — update unread count in frontend
  const io = getIO()

  // Tell receiver — their unread count for this conv is now 0
  io.to(myId).emit('dm_read', {
    conversationId,
    otherUserId,
    unreadCount: 0,
  })

  // Tell sender — their message was read
  io.to(otherUserId.toString()).emit('dm_messages_seen', {
    conversationId,
    readBy: myId,
  })

  return successResponse(res, 200, 'Messages marked as read', { unreadCount: 0 })
})

// @desc    Send DM
// @route   POST /api/dm/:userId
export const sendDM = expressAsyncHandler(async (req, res) => {
  const { text } = req.body
  const receiverId = req.params.userId

  if (!text?.trim()) return errorResponse(res, 400, 'Message cannot be empty')
  if (receiverId === req.user._id.toString())
    return errorResponse(res, 400, 'Cannot DM yourself')

  const receiver = await User.findById(receiverId)
  if (!receiver) return errorResponse(res, 404, 'User not found')

  const conversationId = getConversationId(req.user._id, receiverId)

  const message = await DirectMessage.create({
    text: text.trim(),
    sender: req.user._id,
    receiver: receiverId,
    conversationId,
  })

  const populated = await DirectMessage.findById(message._id)
    .populate('sender', 'username profilePicture isOnline')
    .populate('receiver', 'username profilePicture isOnline')

  const io = getIO()

  // Emit new DM to both sender and receiver
  io.to(receiverId.toString()).emit('new_dm', populated)
  io.to(req.user._id.toString()).emit('new_dm', populated)

  // Create and emit notification to receiver
  const notification = await Notification.create({
    recipient: receiverId,
    sender: req.user._id,
    type: 'dm',
    message: `${req.user.username} sent you a message: "${text.slice(0, 60)}${text.length > 60 ? '...' : ''}"`,
  })

  const populatedNotif = await Notification.findById(notification._id)
    .populate('sender', 'username profilePicture')

  io.to(receiverId.toString()).emit('new_notification', populatedNotif)

  return successResponse(res, 201, 'DM sent', populated)
})

// @desc    Delete DM
// @route   DELETE /api/dm/:messageId
export const deleteDM = expressAsyncHandler(async (req, res) => {
  const message = await DirectMessage.findById(req.params.messageId)
  if (!message) return errorResponse(res, 404, 'Message not found')

  const isSender = message.sender.toString() === req.user._id.toString()
  if (!isSender) return errorResponse(res, 403, 'Not authorized')

  message.isDeleted = true
  message.text = 'This message was deleted'
  await message.save()

  const io = getIO()
  io.to(message.receiver.toString()).emit('dm_deleted', {
    messageId: message._id,
    conversationId: message.conversationId,
  })
  io.to(message.sender.toString()).emit('dm_deleted', {
    messageId: message._id,
    conversationId: message.conversationId,
  })

  return successResponse(res, 200, 'DM deleted')
})