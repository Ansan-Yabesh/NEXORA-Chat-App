import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Shield, ShieldOff, Trash2,
  MessageCircle, X, ChevronLeft, ChevronRight,
  User, Mail, Calendar, Hash, Filter
} from 'lucide-react'
import {
  getAllUsers, blockUser, unblockUser,
  deleteUser, adminSendDM, getUserDetails,
} from '../../api/admin.api.js'
import { useSocket } from '../../context/SocketContext.jsx'
import toast from 'react-hot-toast'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'online', label: 'Online' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'verified', label: 'Verified' },
]

const AdminUsers = () => {
  const socket = useSocket()
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState(null)
  const [showDMModal, setShowDMModal] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null)
  const [actionLoading, setActionLoading] = useState(null)

  useEffect(() => {
    fetchUsers()
  }, [page, search, filter])

  // Real-time online status updates
  useEffect(() => {
    if (!socket) return

    socket.on('user_online_updated', ({ userId, isOnline }) => {
      setUsers((prev) =>
        prev.map((u) => u._id === userId ? { ...u, isOnline } : u)
      )
    })

    return () => {
      socket.off('user_online_updated')
    }
  }, [socket])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await getAllUsers({
        search,
        filter: filter === 'all' ? '' : filter,
        page,
        limit: 15,
      })
      setUsers(res.data.users)
      setTotal(res.data.total)
      setTotalPages(res.data.totalPages)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleBlock = async (userId) => {
    setActionLoading(userId + '_block')
    try {
      await blockUser(userId)
      toast.success('User blocked')
      // Optimistic update
      setUsers((prev) =>
        prev.map((u) => u._id === userId ? { ...u, isBlocked: true, isOnline: false } : u)
      )
      setSelectedUser(null)
    } catch (err) {
      toast.error('Failed to block user')
      fetchUsers()
    } finally {
      setActionLoading(null)
    }
  }

  const handleUnblock = async (userId) => {
    setActionLoading(userId + '_unblock')
    try {
      await unblockUser(userId)
      toast.success('User unblocked 💜')
      setUsers((prev) =>
        prev.map((u) => u._id === userId ? { ...u, isBlocked: false } : u)
      )
      setSelectedUser(null)
    } catch (err) {
      toast.error('Failed to unblock user')
      fetchUsers()
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (userId) => {
    setActionLoading(userId + '_delete')
    try {
      await deleteUser(userId)
      toast.success('User deleted')
      // Optimistic remove
      setUsers((prev) => prev.filter((u) => u._id !== userId))
      setTotal((prev) => prev - 1)
      setShowDeleteConfirm(null)
      setSelectedUser(null)
    } catch (err) {
      toast.error('Failed to delete user')
      fetchUsers()
    } finally {
      setActionLoading(null)
    }
  }

  const handleViewDetails = async (userId) => {
    try {
      const res = await getUserDetails(userId)
      setSelectedUser(res.data)
    } catch (err) {
      toast.error('Failed to fetch user details')
    }
  }

  return (
    <div className='p-4 sm:p-6 lg:p-8'>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className='mb-6'
      >
        <h1 className='text-white font-bold text-xl sm:text-2xl'>User Management</h1>
        <p className='text-gray-400 text-sm mt-1'>
          {total.toLocaleString()} total users
        </p>
      </motion.div>

      {/* Search + Filter */}
      <div className='flex flex-col sm:flex-row gap-3 mb-5'>
        <div className='relative flex-1'>
          <Search className='w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-500' />
          <input
            type='text'
            placeholder='Search by username or email...'
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            className='w-full bg-[#1E1B2E] text-white text-sm rounded-xl pl-11 pr-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
          />
        </div>
        <div className='flex gap-2 overflow-x-auto pb-1 sm:pb-0'>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => { setFilter(f.value); setPage(1) }}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex-shrink-0 ${
                filter === f.value
                  ? 'bg-purple-600 text-white'
                  : 'bg-[#1E1B2E] text-gray-400 hover:text-white hover:bg-purple-600/20'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className='bg-[#1E1B2E] rounded-2xl border border-purple-900/30 overflow-hidden'
      >
        {loading ? (
          <div className='flex flex-col items-center justify-center py-16 gap-3'>
            <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
            <p className='text-gray-500 text-sm'>Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-16 text-center px-4'>
            <div className='w-14 h-14 bg-purple-600/10 rounded-full flex items-center justify-center mb-3'>
              <Users className='w-7 h-7 text-gray-600' />
            </div>
            <p className='text-gray-400 text-sm font-medium'>No users found</p>
            <p className='text-gray-600 text-xs mt-1'>
              Try adjusting your search or filter
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className='hidden md:block overflow-x-auto'>
              <table className='w-full'>
                <thead>
                  <tr className='border-b border-purple-900/30'>
                    {['User', 'Email', 'Status', 'Joined', 'Actions'].map((h) => (
                      <th key={h} className={`px-5 py-3 text-gray-500 text-xs font-semibold uppercase tracking-wider ${
                        h === 'Actions' ? 'text-right' : 'text-left'
                      }`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {users.map((user) => (
                      <motion.tr
                        key={user._id}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, height: 0 }}
                        className='border-b border-purple-900/20 hover:bg-purple-600/5 transition'
                      >
                        <td className='px-5 py-3.5'>
                          <div className='flex items-center gap-3'>
                            <div className='relative flex-shrink-0'>
                              <div
                                className='w-9 h-9 rounded-full bg-purple-700 overflow-hidden'
                                style={user.isOnline ? {
                                  boxShadow: '0 0 0 2px #7C3AED, 0 0 8px rgba(124,58,237,0.5)',
                                } : {}}
                              >
                                {user.profilePicture ? (
                                  <img src={user.profilePicture} alt='' className='w-full h-full object-cover' />
                                ) : (
                                  <span className='w-full h-full flex items-center justify-center text-white text-sm font-bold'>
                                    {user.username[0].toUpperCase()}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div>
                              <p className='text-white text-sm font-medium'>{user.username}</p>
                              <p className='text-gray-500 text-xs'>
                                {user.messageCount || 0} messages
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className='px-5 py-3.5'>
                          <p className='text-gray-300 text-sm truncate max-w-[160px]'>
                            {user.email}
                          </p>
                        </td>
                        <td className='px-5 py-3.5'>
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                            user.isBlocked
                              ? 'bg-red-500/20 text-red-400'
                              : user.isOnline
                                ? 'bg-purple-500/20 text-purple-400'
                                : 'bg-gray-500/20 text-gray-400'
                          }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${
                              user.isBlocked ? 'bg-red-400'
                                : user.isOnline ? 'bg-purple-400'
                                : 'bg-gray-400'
                            }`} />
                            {user.isBlocked ? 'Blocked' : user.isOnline ? 'Online' : 'Offline'}
                          </span>
                        </td>
                        <td className='px-5 py-3.5'>
                          <p className='text-gray-400 text-sm'>
                            {new Date(user.createdAt).toLocaleDateString()}
                          </p>
                        </td>
                        <td className='px-5 py-3.5'>
                          <div className='flex items-center justify-end gap-1.5'>
                            {/* <button onClick={() => handleViewDetails(user._id)}
                              className='p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-400/10 rounded-lg transition'
                              title='View details'>
                              <User className='w-4 h-4' />
                            </button> */}
                            <button onClick={() => setShowDMModal(user)}
                              className='p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition'
                              title='Send DM'>
                              <MessageCircle className='w-4 h-4' />
                            </button>
                            {user.isBlocked ? (
                              <button
                                onClick={() => handleUnblock(user._id)}
                                disabled={actionLoading === user._id + '_unblock'}
                                className='p-2 text-gray-400 hover:text-green-400 hover:bg-green-400/10 rounded-lg transition disabled:opacity-50'
                                title='Unblock'>
                                <ShieldOff className='w-4 h-4' />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleBlock(user._id)}
                                disabled={actionLoading === user._id + '_block'}
                                className='p-2 text-gray-400 hover:text-yellow-400 hover:bg-yellow-400/10 rounded-lg transition disabled:opacity-50'
                                title='Block'>
                                <Shield className='w-4 h-4' />
                              </button>
                            )}
                            <button
                              onClick={() => setShowDeleteConfirm(user)}
                              className='p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition'
                              title='Delete'>
                              <Trash2 className='w-4 h-4' />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className='md:hidden divide-y divide-purple-900/20'>
              {users.map((user) => (
                <div key={user._id} className='p-4'>
                  <div className='flex items-center gap-3 mb-3'>
                    <div
                      className='w-10 h-10 rounded-full bg-purple-700 overflow-hidden flex-shrink-0'
                      style={user.isOnline ? {
                        boxShadow: '0 0 0 2px #7C3AED, 0 0 8px rgba(124,58,237,0.5)',
                      } : {}}
                    >
                      {user.profilePicture ? (
                        <img src={user.profilePicture} alt='' className='w-full h-full object-cover' />
                      ) : (
                        <span className='w-full h-full flex items-center justify-center text-white text-sm font-bold'>
                          {user.username[0].toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className='flex-1 min-w-0'>
                      <p className='text-white text-sm font-semibold'>{user.username}</p>
                      <p className='text-gray-500 text-xs truncate'>{user.email}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium flex-shrink-0 ${
                      user.isBlocked
                        ? 'bg-red-500/20 text-red-400'
                        : user.isOnline
                          ? 'bg-purple-500/20 text-purple-400'
                          : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {user.isBlocked ? 'Blocked' : user.isOnline ? 'Online' : 'Offline'}
                    </span>
                  </div>
                  <div className='grid grid-cols-4 gap-2'>
                    <button onClick={() => handleViewDetails(user._id)}
                      className='py-2 bg-purple-600/20 text-purple-400 rounded-lg text-xs font-medium text-center'>
                      Details
                    </button>
                    <button onClick={() => setShowDMModal(user)}
                      className='py-2 bg-blue-600/20 text-blue-400 rounded-lg text-xs font-medium text-center'>
                      DM
                    </button>
                    {user.isBlocked ? (
                      <button onClick={() => handleUnblock(user._id)}
                        className='py-2 bg-green-600/20 text-green-400 rounded-lg text-xs font-medium text-center'>
                        Unblock
                      </button>
                    ) : (
                      <button onClick={() => handleBlock(user._id)}
                        className='py-2 bg-yellow-600/20 text-yellow-400 rounded-lg text-xs font-medium text-center'>
                        Block
                      </button>
                    )}
                    <button onClick={() => setShowDeleteConfirm(user)}
                      className='py-2 bg-red-600/20 text-red-400 rounded-lg text-xs font-medium text-center'>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Pagination */}
        {totalPages > 1 && !loading && (
          <div className='flex items-center justify-between px-4 sm:px-5 py-3 border-t border-purple-900/30'>
            <p className='text-gray-500 text-xs'>
              Page {page} of {totalPages} · {total.toLocaleString()} users
            </p>
            <div className='flex gap-1'>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = Math.max(1, Math.min(page - 2 + i, totalPages - 4 + i))
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-xs font-medium transition ${
                      page === pageNum
                        ? 'bg-purple-600 text-white'
                        : 'text-gray-400 hover:text-white hover:bg-purple-600/20'
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              })}
            </div>
            <div className='flex gap-1'>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className='p-2 text-gray-400 hover:text-white disabled:opacity-30 transition'>
                <ChevronLeft className='w-4 h-4' />
              </button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className='p-2 text-gray-400 hover:text-white disabled:opacity-30 transition'>
                <ChevronRight className='w-4 h-4' />
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* User Detail Modal */}
      <AnimatePresence>
        {selectedUser && (
          <UserDetailModal
            user={selectedUser}
            onClose={() => setSelectedUser(null)}
            onBlock={handleBlock}
            onUnblock={handleUnblock}
            onDelete={(user) => { setShowDeleteConfirm(user); setSelectedUser(null) }}
            onDM={(user) => { setShowDMModal(user); setSelectedUser(null) }}
            actionLoading={actionLoading}
          />
        )}
      </AnimatePresence>

      {/* DM Modal */}
      <AnimatePresence>
        {showDMModal && (
          <DMModal user={showDMModal} onClose={() => setShowDMModal(null)} />
        )}
      </AnimatePresence>

      {/* Delete Confirm */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <ConfirmModal
            title='Delete User'
            message={`Delete "${showDeleteConfirm.username}"? This removes all their messages and data permanently.`}
            confirmLabel='Delete'
            confirmClass='bg-red-600 hover:bg-red-700'
            onConfirm={() => handleDelete(showDeleteConfirm._id)}
            onClose={() => setShowDeleteConfirm(null)}
            loading={actionLoading === showDeleteConfirm._id + '_delete'}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

// User Detail Modal
const UserDetailModal = ({ user, onClose, onBlock, onUnblock, onDelete, onDM, actionLoading }) => (
  <div className='fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4'>
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className='w-full max-w-md bg-[#1E1B2E] rounded-2xl border border-purple-900/50 overflow-hidden shadow-2xl'
    >
      <div className='h-20 bg-gradient-to-r from-purple-900 to-purple-600 relative'>
        {user.coverPhoto && (
          <img src={user.coverPhoto} alt='' className='w-full h-full object-cover' />
        )}
        <button onClick={onClose}
          className='absolute top-3 right-3 p-1.5 bg-black/40 text-white rounded-lg hover:bg-black/60 transition'>
          <X className='w-4 h-4' />
        </button>
      </div>

      <div className='px-5 pb-5'>
        <div className='flex items-end gap-3 -mt-7 mb-4'>
          <div
            className='w-14 h-14 rounded-full border-4 border-[#1E1B2E] bg-purple-700 overflow-hidden flex-shrink-0'
            style={user.isOnline ? {
              boxShadow: '0 0 0 2px #7C3AED, 0 0 12px rgba(124,58,237,0.7)',
            } : {}}
          >
            {user.profilePicture ? (
              <img src={user.profilePicture} alt='' className='w-full h-full object-cover' />
            ) : (
              <span className='w-full h-full flex items-center justify-center text-white font-bold text-lg'>
                {user.username[0].toUpperCase()}
              </span>
            )}
          </div>
          <div className='flex-1 min-w-0 pb-1'>
            <h3 className='text-white font-bold text-lg'>{user.username}</h3>
            <span className={`text-xs px-2 py-0.5 rounded-lg ${
              user.isBlocked ? 'bg-red-500/20 text-red-400'
                : user.isOnline ? 'bg-purple-500/20 text-purple-400'
                : 'bg-gray-500/20 text-gray-400'
            }`}>
              {user.isBlocked ? 'Blocked' : user.isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </div>

        <div className='grid grid-cols-2 gap-2.5 mb-4'>
          {[
            { icon: Mail, label: 'Email', value: user.email },
            { icon: Calendar, label: 'Joined', value: new Date(user.createdAt).toLocaleDateString() },
            { icon: MessageSquare, label: 'Messages', value: user.messageCount || 0 },
            { icon: Hash, label: 'Communities', value: user.communities?.length || 0 },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className='bg-[#2D2B3D] rounded-xl p-3'>
              <div className='flex items-center gap-1.5 mb-1'>
                <Icon className='w-3.5 h-3.5 text-purple-400' />
                <span className='text-gray-400 text-xs'>{label}</span>
              </div>
              <p className='text-white text-sm font-medium truncate'>{value}</p>
            </div>
          ))}
        </div>

        {user.bio && (
          <p className='text-gray-400 text-xs mb-4 bg-[#2D2B3D] rounded-xl p-3 leading-relaxed'>
            {user.bio}
          </p>
        )}

        <div className='flex gap-2'>
          <button onClick={() => onDM(user)}
            className='flex-1 flex items-center justify-center gap-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 font-medium py-2.5 rounded-xl transition text-xs sm:text-sm'>
            <MessageCircle className='w-4 h-4' />DM
          </button>
          {user.isBlocked ? (
            <button onClick={() => onUnblock(user._id)}
              disabled={actionLoading === user._id + '_unblock'}
              className='flex-1 flex items-center justify-center gap-1.5 bg-green-600/20 hover:bg-green-600/30 text-green-400 font-medium py-2.5 rounded-xl transition text-xs sm:text-sm disabled:opacity-50'>
              <ShieldOff className='w-4 h-4' />Unblock
            </button>
          ) : (
            <button onClick={() => onBlock(user._id)}
              disabled={actionLoading === user._id + '_block'}
              className='flex-1 flex items-center justify-center gap-1.5 bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-400 font-medium py-2.5 rounded-xl transition text-xs sm:text-sm disabled:opacity-50'>
              <Shield className='w-4 h-4' />Block
            </button>
          )}
          <button onClick={() => onDelete(user)}
            className='flex-1 flex items-center justify-center gap-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 font-medium py-2.5 rounded-xl transition text-xs sm:text-sm'>
            <Trash2 className='w-4 h-4' />Delete
          </button>
        </div>
      </div>
    </motion.div>
  </div>
)

// DM Modal
const DMModal = ({ user, onClose }) => {
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  const handleSend = async () => {
    if (!text.trim()) return
    setSending(true)
    try {
      await adminSendDM(user._id, text.trim())
      toast.success(`DM sent to ${user.username} 💜`)
      onClose()
    } catch (err) {
      toast.error('Failed to send DM')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className='fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0'>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className='w-full max-w-md bg-[#1E1B2E] rounded-2xl border border-purple-900/50 shadow-2xl overflow-hidden'
      >
        <div className='flex items-center justify-between px-5 py-4 border-b border-purple-900/40'>
          <div className='flex items-center gap-3'>
            <div className='w-8 h-8 rounded-full bg-purple-700 overflow-hidden'>
              {user.profilePicture ? (
                <img src={user.profilePicture} alt='' className='w-full h-full object-cover' />
              ) : (
                <span className='w-full h-full flex items-center justify-center text-white text-xs font-bold'>
                  {user.username[0].toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <p className='text-white text-sm font-semibold'>DM to {user.username}</p>
              <p className='text-gray-500 text-xs'>Admin Message</p>
            </div>
          </div>
          <button onClick={onClose}
            className='p-1.5 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'>
            <X className='w-5 h-5' />
          </button>
        </div>
        <div className='p-5'>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder='Type your message...'
            rows={4}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
            }}
            className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500 resize-none mb-3'
          />
          <div className='flex gap-3'>
            <button onClick={onClose}
              className='flex-1 bg-[#2D2B3D] hover:bg-[#353346] text-gray-300 font-medium py-3 rounded-xl transition text-sm'>
              Cancel
            </button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSend}
              disabled={!text.trim() || sending}
              className='flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 text-sm'
            >
              {sending ? 'Sending...' : 'Send 💜'}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// Confirm Modal
const ConfirmModal = ({ title, message, confirmLabel, confirmClass, onConfirm, onClose, loading }) => (
  <div className='fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4'>
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className='w-full max-w-sm bg-[#1E1B2E] rounded-2xl border border-purple-900/50 shadow-2xl p-6'
    >
      <h3 className='text-white font-bold text-lg mb-2'>{title}</h3>
      <p className='text-gray-400 text-sm mb-6 leading-relaxed'>{message}</p>
      <div className='flex gap-3'>
        <button onClick={onClose}
          className='flex-1 bg-[#2D2B3D] hover:bg-[#353346] text-gray-300 font-medium py-3 rounded-xl transition text-sm'>
          Cancel
        </button>
        <button onClick={onConfirm} disabled={loading}
          className={`flex-1 ${confirmClass} text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 text-sm`}>
          {loading ? 'Processing...' : confirmLabel}
        </button>
      </div>
    </motion.div>
  </div>
)

export default AdminUsers