import expressAsyncHandler from 'express-async-handler'
import Message from '../models/Message.js'
import Community from '../models/Community.js'
import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { getIO } from '../config/socket.js'

const extractMentions = async (text, communityId) => {
  const mentionRegex = /@(\w+)/g
  const matches = [...text.matchAll(mentionRegex)]
  if (!matches.length) return []
  const usernames = matches.map((m) => m[1])
  const community = await Community.findById(communityId)
    .populate('members', '_id username')
  const mentionedUsers = community.members.filter((m) =>
    usernames.includes(m.username)
  )
  return mentionedUsers.map((u) => u._id)
}

export const getMessages = expressAsyncHandler(async (req, res) => {
  const { page = 1, limit = 50 } = req.query
  const messages = await Message.find({
    channel: req.params.channelId,
    isDeleted: false,
  })
    .populate('sender', 'username profilePicture isOnline')
    .populate('mentions', 'username')
    .populate({ path: 'replyTo', populate: { path: 'sender', select: 'username' } })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean()

  return successResponse(res, 200, 'Messages fetched', messages.reverse())
})

export const getPinnedMessage = expressAsyncHandler(async (req, res) => {
  const pinned = await Message.findOne({
    channel: req.params.channelId,
    isPinned: true,
    isDeleted: false,
  }).populate('sender', 'username profilePicture')

  return successResponse(res, 200, 'Pinned message fetched', pinned)
})

export const sendMessage = expressAsyncHandler(async (req, res) => {
  const { text, replyTo } = req.body
  const { channelId } = req.params

  if (!text?.trim()) return errorResponse(res, 400, 'Message cannot be empty')

  const Channel = (await import('../models/Channel.js')).default
  const channel = await Channel.findById(channelId)
  if (!channel) return errorResponse(res, 404, 'Channel not found')

  const community = await Community.findById(channel.community)
  const isMember = community.members.some(
    (m) => m.toString() === req.user._id.toString()
  )
  if (!isMember) return errorResponse(res, 403, 'Not a member of this community')

  const mentions = await extractMentions(text, channel.community)

  const message = await Message.create({
    text: text.trim(),
    sender: req.user._id,
    channel: channelId,
    community: channel.community,
    mentions,
    replyTo: replyTo || null,
  })

  const populated = await Message.findById(message._id)
    .populate('sender', 'username profilePicture isOnline')
    .populate('mentions', 'username')
    .populate({ path: 'replyTo', populate: { path: 'sender', select: 'username' } })

  // Increment message count atomically
  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $inc: { messageCount: 1 } },
    { new: true }
  ).select('messageCount username')

  const io = getIO()

  // Emit message to channel
  io.to(channelId).emit('new_message', populated)

  // Emit leaderboard update with updated count
  io.to(channel.community.toString()).emit('leaderboard_update', {
    communityId: channel.community.toString(),
    userId: req.user._id.toString(),
    messageCount: updatedUser.messageCount,
  })

  // Emit stats update to admin
  io.to('admin_room').emit('stats_update_message')

  // Handle mention notifications
  for (const userId of mentions) {
    if (userId.toString() === req.user._id.toString()) continue

    const notification = await Notification.create({
      recipient: userId,
      sender: req.user._id,
      type: 'mention',
      message: `${req.user.username} mentioned you: "${text.slice(0, 60)}${text.length > 60 ? '...' : ''}"`,
      communityId: channel.community,
      channelId,
    })

    const populatedNotif = await Notification.findById(notification._id)
      .populate('sender', 'username profilePicture')

    io.to(userId.toString()).emit('new_notification', populatedNotif)
  }

  return successResponse(res, 201, 'Message sent', populated)
})

export const deleteMessage = expressAsyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id)
  if (!message) return errorResponse(res, 404, 'Message not found')

  const isSender = message.sender.toString() === req.user._id.toString()
  const isAdmin = req.user.role === 'admin'
  const community = await Community.findById(message.community)
  const isOwner = community?.owner.toString() === req.user._id.toString()

  if (!isSender && !isAdmin && !isOwner)
    return errorResponse(res, 403, 'Not authorized to delete this message')

  message.isDeleted = true
  message.text = 'This message was deleted'
  await message.save()

  const io = getIO()
  io.to(message.channel.toString()).emit('message_deleted', {
    messageId: message._id,
    channelId: message.channel,
  })

  return successResponse(res, 200, 'Message deleted')
})

export const pinMessage = expressAsyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id)
  if (!message) return errorResponse(res, 404, 'Message not found')

  const community = await Community.findById(message.community)
  const isOwner = community.owner.toString() === req.user._id.toString()
  const isAdmin = req.user.role === 'admin'
  const isSender = message.sender.toString() === req.user._id.toString()

  if (!isSender && !isOwner && !isAdmin)
    return errorResponse(res, 403, 'Only message sender, owner or admin can pin')

  await Message.updateMany(
    { channel: message.channel, isPinned: true },
    { isPinned: false, pinnedBy: null }
  )

  message.isPinned = true
  message.pinnedBy = req.user._id
  await message.save()

  const populated = await Message.findById(message._id)
    .populate('sender', 'username profilePicture')
    .populate('pinnedBy', 'username')

  const io = getIO()
  io.to(message.channel.toString()).emit('message_pinned', populated)

  return successResponse(res, 200, 'Message pinned', populated)
})

export const unpinMessage = expressAsyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id)
  if (!message) return errorResponse(res, 404, 'Message not found')

  message.isPinned = false
  message.pinnedBy = null
  await message.save()

  const io = getIO()
  io.to(message.channel.toString()).emit('message_unpinned', {
    channelId: message.channel,
  })

  return successResponse(res, 200, 'Message unpinned')
})