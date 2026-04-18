import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useDMStore from '../../store/dmStore.js'
import useAuthStore from '../../store/authStore.js'
import { useSocket } from '../../context/SocketContext.jsx'
import { getDMMessages, markDMAsRead } from '../../api/dm.api.js'
import DMBubble from './DMBubble.jsx'
import DMInput from './DMInput.jsx'
import { formatDate } from '../../utils/formatTime.js'

const DMWindow = () => {
  const socket = useSocket()
  const { user } = useAuthStore()
  const {
    activeConversation,
    dmMessages,
    setDMMessages,
    clearUnread,
  } = useDMStore()

  const [loading, setLoading] = useState(true)
  const [typingUser, setTypingUser] = useState(null)
  const bottomRef = useRef(null)
  const prevConvRef = useRef(null)

  useEffect(() => {
    if (!activeConversation?.otherUser?._id) return

    // Leave previous DM room
    if (prevConvRef.current && socket) {
      socket.emit('leave_dm_room', prevConvRef.current)
    }

    // Join new DM room
    if (socket) {
      socket.emit('join_dm_room', activeConversation.conversationId)
      socket.on('dm_user_typing', ({ username }) => setTypingUser(username))
      socket.on('dm_user_stop_typing', () => setTypingUser(null))
    }

    prevConvRef.current = activeConversation.conversationId

    fetchMessages()

    return () => {
      if (socket) {
        socket.off('dm_user_typing')
        socket.off('dm_user_stop_typing')
      }
    }
  }, [activeConversation?.otherUser?._id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [dmMessages, typingUser])

  const fetchMessages = async () => {
    setLoading(true)
    try {
      const res = await getDMMessages(activeConversation.otherUser._id)
      setDMMessages(res.data)

      // ← Mark as read immediately when conversation opens
      await markAsRead()
    } catch (err) {
      setDMMessages([])
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async () => {
    try {
      if (!activeConversation?.otherUser?._id) return

      // Clear in frontend store immediately — no waiting
      clearUnread(activeConversation.conversationId)

      // Then update DB + emit socket
      await markDMAsRead(activeConversation.otherUser._id)
    } catch (err) {
      console.error('Mark as read error:', err)
    }
  }

  const otherUser = activeConversation?.otherUser

  // Group by date
  const groupedMessages = dmMessages.reduce((groups, message) => {
    const date = formatDate(message.createdAt)
    if (!groups[date]) groups[date] = []
    groups[date].push(message)
    return groups
  }, {})

  return (
    <div className='flex flex-col h-full bg-[#0F0F1A]'>

      {/* Header */}
      <div className='flex items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-[#1E1B2E] border-b border-purple-900/40 flex-shrink-0'>
        <div className='relative flex-shrink-0'>
          <div className='w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-purple-700 overflow-hidden'>
            {otherUser?.profilePicture ? (
              <img src={otherUser.profilePicture} alt='' className='w-full h-full object-cover' />
            ) : (
              <span className='w-full h-full flex items-center justify-center text-white font-bold'>
                {otherUser?.username?.[0]?.toUpperCase()}
              </span>
            )}
          </div>
          <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#1E1B2E] ${
            otherUser?.isOnline ? 'bg-green-400' : 'bg-gray-600'
          }`} />
        </div>
        <div className='flex-1 min-w-0'>
          <h2 className='text-white font-semibold text-sm sm:text-base truncate'>
            {otherUser?.username}
          </h2>
          <p className='text-xs'>
            {otherUser?.isOnline
              ? <span className='text-green-400'>● Online</span>
              : <span className='text-gray-500'>● Offline</span>
            }
          </p>
        </div>
        {otherUser?.status && (
          <span className='text-xs text-gray-500 hidden sm:block truncate max-w-[120px]'>
            {otherUser.status}
          </span>
        )}
      </div>

      {/* Messages */}
      <div className='flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-1 scrollbar-thin scrollbar-thumb-purple-900'>
        {loading ? (
          <div className='flex items-center justify-center h-full'>
            <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
          </div>
        ) : dmMessages.length === 0 ? (
          <div className='flex flex-col items-center justify-center h-full text-center px-4'>
            <div className='w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center mb-4 overflow-hidden'>
              {otherUser?.profilePicture ? (
                <img src={otherUser.profilePicture} alt='' className='w-full h-full object-cover' />
              ) : (
                <span className='text-white text-2xl font-bold'>
                  {otherUser?.username?.[0]?.toUpperCase()}
                </span>
              )}
            </div>
            <h3 className='text-white font-bold text-lg mb-1'>
              {otherUser?.username}
            </h3>
            <p className='text-gray-400 text-sm'>
              Start your conversation. Say hi! 👋
            </p>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date}>
              <div className='flex items-center gap-3 my-4'>
                <div className='flex-1 h-px bg-purple-900/40' />
                <span className='text-gray-500 text-xs font-medium px-2'>{date}</span>
                <div className='flex-1 h-px bg-purple-900/40' />
              </div>
              {msgs.map((message, index) => (
                <DMBubble
                  key={message._id}
                  message={message}
                  prevMessage={msgs[index - 1]}
                />
              ))}
            </div>
          ))
        )}

        {/* Typing Indicator */}
        <AnimatePresence>
          {typingUser && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className='flex items-center gap-2 px-2 py-1'
            >
              <div className='flex gap-1'>
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
                    className='w-1.5 h-1.5 rounded-full bg-purple-400'
                  />
                ))}
              </div>
              <span className='text-gray-400 text-xs'>{typingUser} is typing...</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <DMInput
        otherUser={otherUser}
        conversationId={activeConversation?.conversationId}
      />
    </div>
  )
}

export default DMWindow