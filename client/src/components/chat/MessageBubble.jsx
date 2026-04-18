import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2, Pin } from 'lucide-react'
import { deleteMessage, pinMessage } from '../../api/message.api.js'
import useAuthStore from '../../store/authStore.js'
import useMessageStore from '../../store/messageStore.js'
import { formatTime } from '../../utils/formatTime.js'
import toast from 'react-hot-toast'

const MessageBubble = ({ message, prevMessage, community, channel }) => {
  const { user } = useAuthStore()
  const { removeMessage, setPinnedMessage } = useMessageStore()
  const [showActions, setShowActions] = useState(false)

  const isSender = message.sender?._id === user?._id
  const isAdmin = user?.role === 'admin'
  const isOwner = community?.owner?._id === user?._id ||
    community?.owner === user?._id

  // Fix 8 — Only sender or admin can delete
  const canDelete = isSender || isAdmin

  // Fix 8 — Only sender, community owner, or admin can pin
  const canPin = isSender || isOwner || isAdmin

  const isSameSender = prevMessage?.sender?._id === message.sender?._id &&
    new Date(message.createdAt) - new Date(prevMessage?.createdAt) < 5 * 60 * 1000

  const handleDelete = async () => {
    try {
      await deleteMessage(message._id)
      removeMessage(message._id)
      toast.success('Message deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete')
    }
    setShowActions(false)
  }

  const handlePin = async () => {
    try {
      const res = await pinMessage(message._id)
      setPinnedMessage(res.data)
      toast.success('Message pinned 📌')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to pin')
    }
    setShowActions(false)
  }

  const renderText = (text) => {
    const parts = text.split(/(@\w+)/g)
    return parts.map((part, i) =>
      part.startsWith('@') ? (
        <span key={i} className='text-purple-400 font-semibold bg-purple-400/10 px-1 rounded'>
          {part}
        </span>
      ) : (
        <span key={i}>{part}</span>
      )
    )
  }

  if (message.isDeleted) {
    return (
      <div className='px-2 py-0.5'>
        <p className='text-gray-600 text-xs italic'>🗑️ This message was deleted</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`group flex items-start gap-3 px-2 py-0.5 rounded-xl hover:bg-purple-600/5 transition ${
        isSameSender ? 'mt-0.5' : 'mt-3'
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar */}
      <div className='flex-shrink-0 w-9'>
        {!isSameSender && (
          <div
            className='w-9 h-9 rounded-full bg-purple-700 overflow-hidden'
            style={
              message.sender?.isOnline
                ? { boxShadow: '0 0 0 2px #7C3AED, 0 0 8px rgba(124,58,237,0.6)' }
                : {}
            }
          >
            {message.sender?.profilePicture ? (
              <img src={message.sender.profilePicture} alt='' className='w-full h-full object-cover' />
            ) : (
              <span className='w-full h-full flex items-center justify-center text-white text-sm font-bold'>
                {message.sender?.username?.[0]?.toUpperCase()}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Content */}
      <div className='flex-1 min-w-0'>
        {!isSameSender && (
          <div className='flex items-baseline gap-2 mb-0.5'>
            <span className={`text-sm font-semibold ${isSender ? 'text-purple-300' : 'text-gray-200'}`}>
              {message.sender?.username}
            </span>
            <span className='text-gray-600 text-[10px]'>
              {formatTime(message.createdAt)}
            </span>
          </div>
        )}

        {message.replyTo && (
          <div className='flex items-center gap-2 mb-1 pl-3 border-l-2 border-purple-500/50'>
            <span className='text-gray-500 text-xs truncate max-w-[200px]'>
              <span className='text-purple-400'>@{message.replyTo.sender?.username}</span>
              {' '}{message.replyTo.text}
            </span>
          </div>
        )}

        <p className='text-gray-200 text-sm leading-relaxed break-words'>
          {renderText(message.text)}
          {message.isEdited && (
            <span className='text-gray-600 text-[10px] ml-1'>(edited)</span>
          )}
        </p>
      </div>

      {/* Actions — only show for authorized users */}
      <AnimatePresence>
        {showActions && (canDelete || canPin) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className='flex items-center gap-1 flex-shrink-0'
          >
            {canPin && !message.isPinned && (
              <button
                onClick={handlePin}
                className='p-1.5 text-gray-500 hover:text-purple-400 hover:bg-purple-400/10 rounded-lg transition'
                title='Pin message'
              >
                <Pin className='w-3.5 h-3.5' />
              </button>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                className='p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition'
                title='Delete message'
              >
                <Trash2 className='w-3.5 h-3.5' />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default MessageBubble