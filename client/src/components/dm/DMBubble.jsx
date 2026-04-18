import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Trash2 } from 'lucide-react'
import { deleteDM } from '../../api/dm.api.js'
import useAuthStore from '../../store/authStore.js'
import useDMStore from '../../store/dmStore.js'
import { formatTime } from '../../utils/formatTime.js'
import toast from 'react-hot-toast'

const DMBubble = ({ message, prevMessage }) => {
  const { user } = useAuthStore()
  const { removeDMMessage } = useDMStore()
  const [showActions, setShowActions] = useState(false)

  const isSender = message.sender?._id === user?._id
  const isSameSender = prevMessage?.sender?._id === message.sender?._id &&
    new Date(message.createdAt) - new Date(prevMessage?.createdAt) < 5 * 60 * 1000

  const handleDelete = async () => {
    try {
      await deleteDM(message._id)
      removeDMMessage(message._id)
      toast.success('Message deleted')
    } catch (err) {
      toast.error('Failed to delete')
    }
  }

  if (message.isDeleted) {
    return (
      <div className={`flex ${isSender ? 'justify-end' : 'justify-start'} px-2 py-0.5`}>
        <p className='text-gray-600 text-xs italic'>🗑️ Message deleted</p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex items-end gap-2 px-2 ${isSameSender ? 'mt-0.5' : 'mt-3'} ${
        isSender ? 'flex-row-reverse' : 'flex-row'
      }`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar */}
      {!isSender && (
        <div className='flex-shrink-0 w-7'>
          {!isSameSender && (
            <div className='w-7 h-7 rounded-full bg-purple-700 overflow-hidden'>
              {message.sender?.profilePicture ? (
                <img src={message.sender.profilePicture} alt='' className='w-full h-full object-cover' />
              ) : (
                <span className='w-full h-full flex items-center justify-center text-white text-xs font-bold'>
                  {message.sender?.username?.[0]?.toUpperCase()}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bubble */}
      <div className={`max-w-[75%] sm:max-w-[60%] ${isSender ? 'items-end' : 'items-start'} flex flex-col`}>
        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
          isSender
            ? 'bg-purple-600 text-white rounded-br-sm'
            : 'bg-[#1E1B2E] text-gray-200 rounded-bl-sm'
        }`}>
          {message.text}
        </div>
        {!isSameSender && (
          <span className='text-gray-600 text-[10px] mt-1 px-1'>
            {formatTime(message.createdAt)}
          </span>
        )}
      </div>

      {/* Delete action */}
      <AnimatePresence>
        {showActions && isSender && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={handleDelete}
            className='p-1.5 text-gray-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition flex-shrink-0'
          >
            <Trash2 className='w-3.5 h-3.5' />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default DMBubble