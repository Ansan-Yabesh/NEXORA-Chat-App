import { Server } from 'socket.io'
import User from '../models/User.js'
import dotenv from 'dotenv'
dotenv.config()

let io

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  })

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} ⚡`)

    socket.on('join_user_room', async (userId) => {
      socket.join(userId)
      socket.userId = userId
      try {
        await User.findByIdAndUpdate(userId, { isOnline: true })
        io.emit('user_online_updated', { userId, isOnline: true })
      } catch (_) {}
    })

    // Admin joins a special room for live dashboard updates
    socket.on('join_admin_room', () => {
      socket.join('admin_room')
    })

    socket.on('leave_admin_room', () => {
      socket.leave('admin_room')
    })

    socket.on('join_dm_room', (conversationId) => {
      socket.join(`dm_${conversationId}`)
    })

    socket.on('leave_dm_room', (conversationId) => {
      socket.leave(`dm_${conversationId}`)
    })

    socket.on('join_channel', (channelId) => {
      socket.join(channelId)
    })

    socket.on('leave_channel', (channelId) => {
      socket.leave(channelId)
    })

    socket.on('typing_start', ({ channelId, username }) => {
      socket.to(channelId).emit('user_typing', { username })
    })

    socket.on('typing_stop', ({ channelId }) => {
      socket.to(channelId).emit('user_stop_typing')
    })

    socket.on('dm_typing_start', ({ conversationId, username }) => {
      socket.to(`dm_${conversationId}`).emit('dm_user_typing', { username })
    })

    socket.on('dm_typing_stop', ({ conversationId }) => {
      socket.to(`dm_${conversationId}`).emit('dm_user_stop_typing')
    })

    socket.on('disconnect', async () => {
      if (socket.userId) {
        try {
          await User.findByIdAndUpdate(socket.userId, {
            isOnline: false,
            lastSeen: Date.now(),
          })
          io.emit('user_online_updated', {
            userId: socket.userId,
            isOnline: false,
          })
        } catch (_) {}
      }
    })
  })
}

export const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized!')
  return io
}