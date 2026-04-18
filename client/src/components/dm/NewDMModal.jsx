import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Search, MessageCircle } from 'lucide-react'
import { searchUsers } from '../../api/user.api.js'
import useDMStore from '../../store/dmStore.js'

const NewDMModal = ({ onClose, onSelectUser }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const { conversations } = useDMStore()

  const handleSearch = async (value) => {
    setQuery(value)
    if (!value.trim()) { setResults([]); return }
    setLoading(true)
    try {
      const res = await searchUsers(value)
      setResults(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = (user) => {
    // Find existing conversation or create new one
    const existingConv = conversations.find(
      (c) => c.otherUser?._id === user._id
    )

    if (existingConv) {
      onSelectUser(existingConv)
    } else {
      // Create a fresh conversation object for new DM
      onSelectUser({
        conversationId: null,
        otherUser: user,
        lastMessage: null,
        unreadCount: 0,
      })
    }
    onClose()
  }

  return (
    <div className='fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0'>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className='w-full max-w-sm bg-[#1E1B2E] rounded-2xl border border-purple-900/50 shadow-2xl overflow-hidden'
      >
        {/* Header */}
        <div className='flex items-center justify-between px-5 py-4 border-b border-purple-900/40'>
          <h2 className='text-white font-bold text-base'>New Message</h2>
          <button
            onClick={onClose}
            className='p-1.5 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Search */}
        <div className='px-5 py-3 border-b border-purple-900/40'>
          <div className='relative'>
            <Search className='w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500' />
            <input
              type='text'
              placeholder='Search users...'
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              autoFocus
              className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
            />
          </div>
        </div>

        {/* Results */}
        <div className='max-h-64 overflow-y-auto'>
          {loading ? (
            <div className='flex justify-center py-8'>
              <div className='w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
            </div>
          ) : results.length === 0 && query ? (
            <div className='flex flex-col items-center py-8 text-center'>
              <Search className='w-8 h-8 text-gray-600 mb-2' />
              <p className='text-gray-500 text-sm'>No users found</p>
            </div>
          ) : results.length === 0 ? (
            <div className='flex flex-col items-center py-8 text-center'>
              <MessageCircle className='w-8 h-8 text-gray-600 mb-2' />
              <p className='text-gray-500 text-sm'>Search for a user to message</p>
            </div>
          ) : (
            results.map((user) => (
              <button
                key={user._id}
                onClick={() => handleSelect(user)}
                className='w-full flex items-center gap-3 px-5 py-3 hover:bg-purple-600/10 transition text-left'
              >
                <div className='relative flex-shrink-0'>
                  <div className='w-9 h-9 rounded-full bg-purple-700 overflow-hidden'>
                    {user.profilePicture ? (
                      <img src={user.profilePicture} alt='' className='w-full h-full object-cover' />
                    ) : (
                      <span className='w-full h-full flex items-center justify-center text-white text-sm font-bold'>
                        {user.username[0].toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#1E1B2E] ${
                    user.isOnline ? 'bg-green-400' : 'bg-gray-600'
                  }`} />
                </div>
                <div className='flex-1 min-w-0'>
                  <p className='text-white text-sm font-medium truncate'>
                    {user.username}
                  </p>
                  <p className='text-gray-500 text-xs truncate'>{user.status}</p>
                </div>
                <span className={`text-xs ${user.isOnline ? 'text-green-400' : 'text-gray-600'}`}>
                  {user.isOnline ? 'Online' : 'Offline'}
                </span>
              </button>
            ))
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default NewDMModal