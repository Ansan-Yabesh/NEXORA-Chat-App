import expressAsyncHandler from 'express-async-handler'
import Notification from '../models/Notification.js'
import { successResponse } from '../utils/apiResponse.js'

// @desc    Get notifications with unread count
// @route   GET /api/notifications
export const getNotifications = expressAsyncHandler(async (req, res) => {
  const notifications = await Notification.find({
    recipient: req.user._id
  })
    .populate('sender', 'username profilePicture')
    .sort({ createdAt: -1 })
    .limit(30)

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return successResponse(res, 200, 'Notifications fetched', {
    notifications,
    unreadCount,
  })
})

// @desc    Mark all as read + return updated unread count
// @route   PUT /api/notifications/read
export const markAllRead = expressAsyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  )

  return successResponse(res, 200, 'All notifications marked as read', {
    unreadCount: 0,
  })
})

// @desc    Mark single as read
// @route   PUT /api/notifications/:id/read
export const markOneRead = expressAsyncHandler(async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true })

  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
  })

  return successResponse(res, 200, 'Notification marked as read', { unreadCount })
})