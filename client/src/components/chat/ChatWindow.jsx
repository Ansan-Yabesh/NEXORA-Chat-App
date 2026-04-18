import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Hash, Pin } from 'lucide-react'
import { getMessages, getPinnedMessage } from '../../api/message.api.js'
import useMessageStore from '../../store/messageStore.js'
import { useSocket } from '../../context/SocketContext.jsx'
import MessageBubble from './MessageBubble.jsx'
import MessageInput from './MessageInput.jsx'
import PinnedMessage from './PinnedMessage.jsx'
import { formatDate } from '../../utils/formatTime.js'

const ChatWindow = ({ channel, community }) => {
  const socket = useSocket()
  const { messages, setMessages, pinnedMessage, setPinnedMessage } = useMessageStore()
  const [loading, setLoading] = useState(true)
  const [typingUser, setTypingUser] = useState(null)
  const bottomRef = useRef(null)
  const prevChannelRef = useRef(null)

  useEffect(() => {
    if (!channel?._id) return

    // Leave previous channel
    if (prevChannelRef.current && socket) {
      socket.emit('leave_channel', prevChannelRef.current)
    }

    // Join new channel
    if (socket) socket.emit('join_channel', channel._id)
    prevChannelRef.current = channel._id

    fetchMessages()
    fetchPinned()

    // Typing listeners
    if (socket) {
      socket.on('user_typing', ({ username }) => setTypingUser(username))
      socket.on('user_stop_typing', () => setTypingUser(null))
    }

    return () => {
      if (socket) {
        socket.off('user_typing')
        socket.off('user_stop_typing')
      }
    }
  }, [channel._id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typingUser])

  const fetchMessages = async () => {
    setLoading(true)
    try {
      const res = await getMessages(channel._id)
      setMessages(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchPinned = async () => {
    try {
      const res = await getPinnedMessage(channel._id)
      setPinnedMessage(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  // Group messages by date
  const groupedMessages = messages.reduce((groups, message) => {
    const date = formatDate(message.createdAt)
    if (!groups[date]) groups[date] = []
    groups[date].push(message)
    return groups
  }, {})

  return (
    <div className='flex flex-col h-full bg-[#0F0F1A]'>

      {/* Channel Header */}
      <div className='flex items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-[#1E1B2E] border-b border-purple-900/40 flex-shrink-0'>
        <Hash className='w-5 h-5 text-purple-400 flex-shrink-0' />
        <div className='flex-1 min-w-0'>
          <h2 className='text-white font-semibold text-sm sm:text-base truncate'>
            {channel.name}
          </h2>
          {channel.description && (
            <p className='text-gray-500 text-xs truncate hidden sm:block'>
              {channel.description}
            </p>
          )}
        </div>
        {pinnedMessage && (
          <div className='flex items-center gap-1 text-purple-400 text-xs bg-purple-600/10 px-2 py-1 rounded-lg'>
            <Pin className='w-3 h-3' />
            <span className='hidden sm:inline'>Pinned</span>
          </div>
        )}
      </div>

      {/* Pinned Message */}
      <AnimatePresence>
        {pinnedMessage && (
          <PinnedMessage
            message={pinnedMessage}
            community={community}
          />
        )}
      </AnimatePresence>

      {/* Messages Area */}
      <div className='flex-1 overflow-y-auto px-3 sm:px-4 py-4 space-y-1 scrollbar-thin scrollbar-thumb-purple-900'>
        {loading ? (
          <div className='flex items-center justify-center h-full'>
            <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
          </div>
        ) : messages.length === 0 ? (
          <div className='flex flex-col items-center justify-center h-full text-center'>
            <div className='w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center mb-4'>
              <Hash className='w-8 h-8 text-purple-400' />
            </div>
            <h3 className='text-white font-bold text-lg mb-1'>
              Welcome to #{channel.name}!
            </h3>
            <p className='text-gray-400 text-sm'>
              This is the beginning of the channel. Say hello! 👋
            </p>
          </div>
        ) : (
          Object.entries(groupedMessages).map(([date, msgs]) => (
            <div key={date}>
              {/* Date Divider */}
              <div className='flex items-center gap-3 my-4'>
                <div className='flex-1 h-px bg-purple-900/40' />
                <span className='text-gray-500 text-xs font-medium px-2'>
                  {date}
                </span>
                <div className='flex-1 h-px bg-purple-900/40' />
              </div>

              {msgs.map((message, index) => (
                <MessageBubble
                  key={message._id}
                  message={message}
                  prevMessage={msgs[index - 1]}
                  community={community}
                  channel={channel}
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
              <span className='text-gray-400 text-xs'>
                {typingUser} is typing...
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={bottomRef} />
      </div>

      {/* Message Input */}
      <MessageInput channel={channel} community={community} />
    </div>
  )
}

export default ChatWindow