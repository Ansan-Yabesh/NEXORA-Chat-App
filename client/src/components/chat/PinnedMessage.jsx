import { motion } from 'framer-motion'
import { Pin, X } from 'lucide-react'
import { unpinMessage } from '../../api/message.api.js'
import useMessageStore from '../../store/messageStore.js'
import useAuthStore from '../../store/authStore.js'
import toast from 'react-hot-toast'

const PinnedMessage = ({ message, community }) => {
  const { user } = useAuthStore()
  const { setPinnedMessage } = useMessageStore()

  const isOwner = community?.owner?._id === user?._id || community?.owner === user?._id
  const isAdmin = user?.role === 'admin'
  const canUnpin = isOwner || isAdmin

  const handleUnpin = async () => {
    try {
      await unpinMessage(message._id)
      setPinnedMessage(null)
      toast.success('Message unpinned')
    } catch (err) {
      toast.error('Failed to unpin')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className='flex items-center gap-3 px-4 py-2 bg-purple-600/10 border-b border-purple-600/20'
    >
      <Pin className='w-3.5 h-3.5 text-purple-400 flex-shrink-0' />
      <div className='flex-1 min-w-0'>
        <p className='text-[10px] text-purple-400 font-semibold'>
          Pinned by {message.pinnedBy?.username}
        </p>
        <p className='text-gray-300 text-xs truncate'>
          <span className='text-purple-300 font-medium'>
            {message.sender?.username}:{' '}
          </span>
          {message.text}
        </p>
      </div>
      {canUnpin && (
        <button
          onClick={handleUnpin}
          className='p-1 text-gray-500 hover:text-gray-300 transition flex-shrink-0'
        >
          <X className='w-3.5 h-3.5' />
        </button>
      )}
    </motion.div>
  )
}

export default PinnedMessage