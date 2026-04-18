import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Trash2, ChevronLeft,
  ChevronRight, MessageSquare, Hash
} from 'lucide-react'
import { getAllMessages, adminDeleteMessage } from '../../api/admin.api.js'
import { formatTime } from '../../utils/formatTime.js'
import toast from 'react-hot-toast'

const AdminMessages = () => {
  const [messages, setMessages] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  useEffect(() => {
    fetchMessages()
  }, [page, search])

  const fetchMessages = async () => {
    setLoading(true)
    try {
      const res = await getAllMessages({ search, page, limit: 20 })
      setMessages(res.data.messages)
      setTotal(res.data.total)
      setTotalPages(res.data.totalPages)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (messageId) => {
    setDeletingId(messageId)
    try {
      await adminDeleteMessage(messageId)
      toast.success('Message deleted')
      setMessages((prev) => prev.filter((m) => m._id !== messageId))
      setTotal((prev) => prev - 1)
      setConfirmDelete(null)
    } catch (err) {
      toast.error('Failed to delete message')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className='p-4 sm:p-6 lg:p-8'>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className='mb-6'
      >
        <h1 className='text-white font-bold text-xl sm:text-2xl'>Message Moderation</h1>
        <p className='text-gray-400 text-sm mt-1'>
          {total} total messages across all communities
        </p>
      </motion.div>

      {/* Search */}
      <div className='relative mb-5'>
        <Search className='w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-500' />
        <input
          type='text'
          placeholder='Search message content...'
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className='w-full bg-[#1E1B2E] text-white text-sm rounded-xl pl-11 pr-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
        />
      </div>

      {/* Messages List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className='bg-[#1E1B2E] rounded-2xl border border-purple-900/30 overflow-hidden'
      >
        {loading ? (
          <div className='flex justify-center py-16'>
            <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
          </div>
        ) : messages.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-16 text-center'>
            <MessageSquare className='w-10 h-10 text-gray-600 mb-3' />
            <p className='text-gray-400 text-sm'>No messages found</p>
          </div>
        ) : (
          <div className='divide-y divide-purple-900/20'>
            {messages.map((message) => (
              <motion.div
                key={message._id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className='flex items-start gap-3 px-4 sm:px-5 py-4 hover:bg-purple-600/5 transition group'
              >
                {/* Avatar */}
                <div className='w-9 h-9 rounded-full bg-purple-700 overflow-hidden flex-shrink-0 mt-0.5'>
                  {message.sender?.profilePicture ? (
                    <img src={message.sender.profilePicture} alt='' className='w-full h-full object-cover' />
                  ) : (
                    <span className='w-full h-full flex items-center justify-center text-white text-sm font-bold'>
                      {message.sender?.username?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className='flex-1 min-w-0'>
                  <div className='flex items-center gap-2 flex-wrap mb-0.5'>
                    <span className='text-white text-sm font-semibold'>
                      {message.sender?.username}
                    </span>
                    <div className='flex items-center gap-1 text-gray-500 text-xs'>
                      <Hash className='w-3 h-3' />
                      <span>{message.channel?.name}</span>
                      <span>·</span>
                      <span>{message.community?.name}</span>
                    </div>
                    <span className='text-gray-600 text-xs ml-auto'>
                      {formatTime(message.createdAt)}
                    </span>
                  </div>
                  <p className='text-gray-300 text-sm break-words leading-relaxed'>
                    {message.text}
                  </p>
                </div>

                {/* Delete */}
                <button
                  onClick={() => setConfirmDelete(message)}
                  className='p-2 text-gray-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition opacity-0 group-hover:opacity-100 flex-shrink-0'
                >
                  <Trash2 className='w-4 h-4' />
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className='flex items-center justify-between px-5 py-3 border-t border-purple-900/30'>
            <p className='text-gray-400 text-xs'>
              Page {page} of {totalPages} · {total} messages
            </p>
            <div className='flex gap-2'>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className='p-2 text-gray-400 hover:text-white disabled:opacity-30 transition'
              >
                <ChevronLeft className='w-4 h-4' />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className='p-2 text-gray-400 hover:text-white disabled:opacity-30 transition'
              >
                <ChevronRight className='w-4 h-4' />
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Confirm Delete Modal */}
      <AnimatePresence>
        {confirmDelete && (
          <div className='fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4'>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className='w-full max-w-sm bg-[#1E1B2E] rounded-2xl border border-purple-900/50 shadow-2xl p-6'
            >
              <h3 className='text-white font-bold text-lg mb-2'>Delete Message</h3>
              <p className='text-gray-400 text-sm mb-3'>
                Delete this message from <span className='text-purple-400'>{confirmDelete.sender?.username}</span>?
              </p>
              <div className='bg-[#2D2B3D] rounded-xl p-3 mb-5'>
                <p className='text-gray-300 text-xs line-clamp-3'>{confirmDelete.text}</p>
              </div>
              <div className='flex gap-3'>
                <button
                  onClick={() => setConfirmDelete(null)}
                  className='flex-1 bg-[#2D2B3D] hover:bg-[#353346] text-gray-300 font-medium py-3 rounded-xl transition text-sm'
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(confirmDelete._id)}
                  disabled={deletingId === confirmDelete._id}
                  className='flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 text-sm'
                >
                  {deletingId === confirmDelete._id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AdminMessages