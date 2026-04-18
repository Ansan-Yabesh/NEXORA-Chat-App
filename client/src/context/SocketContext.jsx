import { createContext, useContext, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { motion } from 'framer-motion'
import useAuthStore from '../store/authStore.js'
import useMessageStore from '../store/messageStore.js'
import useNotificationStore from '../store/notificationStore.js'
import useDMStore from '../store/dmStore.js'
import { SOCKET_URL } from '../utils/constants.js'
import toast from 'react-hot-toast'

const SocketContext = createContext(null)

const NotificationToast = ({ notification }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '280px' }}>
    <div style={{
      width: '32px', height: '32px', borderRadius: '50%',
      background: '#7C3AED', overflow: 'hidden', flexShrink: 0,
    }}>
      {notification.sender?.profilePicture ? (
        <img src={notification.sender.profilePicture} alt=''
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <span style={{
          width: '100%', height: '100%', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: '12px', fontWeight: 'bold',
        }}>
          {notification.sender?.username?.[0]?.toUpperCase()}
        </span>
      )}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <p style={{ color: '#fff', fontSize: '12px', fontWeight: '600', margin: 0 }}>
        {notification.type === 'dm' ? '💬 New Message' : '🔔 Mentioned'}
      </p>
      <p style={{
        color: '#C4B5FD', fontSize: '11px', margin: 0,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {notification.message}
      </p>
    </div>
  </div>
)

export const SocketProvider = ({ children }) => {
  const socketRef = useRef(null)
  const { user, isAuthenticated } = useAuthStore()
  const { addMessage, removeMessage, setPinnedMessage } = useMessageStore()
  const { addNotification } = useNotificationStore()
  const { addDMMessage, removeDMMessage, updateConversationLastMessage, clearUnread } = useDMStore()

  useEffect(() => {
    if (!isAuthenticated || !user) return

    socketRef.current = io(SOCKET_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    const socket = socketRef.current

    socket.on('connect', () => {
      socket.emit('join_user_room', user._id)
      // Admin joins admin room for live dashboard
      if (user.role === 'admin') {
        socket.emit('join_admin_room')
      }
    })

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message)
    })

    // ── Channel events ──
    socket.on('new_message', (message) => {
      addMessage(message)
    })

    socket.on('message_deleted', ({ messageId }) => {
      removeMessage(messageId)
    })

    socket.on('message_pinned', (message) => {
      setPinnedMessage(message)
    })

    socket.on('message_unpinned', () => {
      setPinnedMessage(null)
    })

    // ── DM events ──
    socket.on('new_dm', (message) => {
      addDMMessage(message)
      updateConversationLastMessage(message)
    })

    socket.on('dm_deleted', ({ messageId }) => {
      removeDMMessage(messageId)
    })

    socket.on('dm_read', ({ conversationId }) => {
      clearUnread(conversationId)
    })

    socket.on('dm_messages_seen', ({ conversationId }) => {
      console.log('Messages seen in:', conversationId)
    })

    // ── Auth events ──
    socket.on('force_logout', ({ message }) => {
      toast.error(message || 'Your account has been blocked')
      useAuthStore.getState().logout()
      window.location.href = '/login'
    })

    socket.on('account_unblocked', ({ message }) => {
      toast.success(message || 'Your account has been unblocked! 💜')
    })

    // ── Real-time notifications ──
    socket.on('new_notification', (notification) => {
      addNotification(notification)

      toast.custom(
        (t) => (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={() => toast.dismiss(t.id)}
            style={{
              background: '#1E1B2E',
              border: '1px solid rgba(124,58,237,0.5)',
              borderRadius: '16px',
              padding: '12px 16px',
              cursor: 'pointer',
              opacity: t.visible ? 1 : 0,
              maxWidth: '320px',
              width: '100%',
            }}
          >
            <NotificationToast notification={notification} />
          </motion.div>
        ),
        { duration: 4000, position: 'top-right' }
      )
    })

    return () => {
      if (user.role === 'admin') {
        socket.emit('leave_admin_room')
      }
      socket.disconnect()
    }
  }, [isAuthenticated, user])

  return (
    <SocketContext.Provider value={socketRef.current}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)