import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Trash2, ChevronLeft, ChevronRight,
  Building2, Users, Lock, Globe, Crown
} from 'lucide-react'
import { getAllCommunities, adminDeleteCommunity } from '../../api/admin.api.js'
import toast from 'react-hot-toast'

const AdminCommunities = () => {
  const [communities, setCommunities] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    fetchCommunities()
  }, [page, search])

  const fetchCommunities = async () => {
    setLoading(true)
    try {
      const res = await getAllCommunities({ search, page, limit: 15 })
      setCommunities(res.data.communities)
      setTotal(res.data.total)
      setTotalPages(res.data.totalPages)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    setDeletingId(id)
    try {
      await adminDeleteCommunity(id)
      toast.success('Community deleted')
      setCommunities((prev) => prev.filter((c) => c._id !== id))
      setTotal((prev) => prev - 1)
      setConfirmDelete(null)
    } catch (err) {
      toast.error('Failed to delete community')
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
        <h1 className='text-white font-bold text-xl sm:text-2xl'>
          Community Management
        </h1>
        <p className='text-gray-400 text-sm mt-1'>
          {total} total communities
        </p>
      </motion.div>

      {/* Search */}
      <div className='relative mb-5'>
        <Search className='w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-500' />
        <input
          type='text'
          placeholder='Search communities...'
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          className='w-full bg-[#1E1B2E] text-white text-sm rounded-xl pl-11 pr-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className='flex justify-center py-16'>
          <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
        </div>
      ) : communities.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-16 text-center'>
          <Building2 className='w-10 h-10 text-gray-600 mb-3' />
          <p className='text-gray-400 text-sm'>No communities found</p>
        </div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
          {communities.map((community) => (
            <motion.div
              key={community._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className='bg-[#1E1B2E] rounded-2xl overflow-hidden border border-purple-900/30 hover:border-purple-600/40 transition'
            >
              {/* Cover */}
              <div className='h-16 bg-gradient-to-r from-purple-900 to-purple-700 relative'>
                {community.coverPhoto && (
                  <img src={community.coverPhoto} alt='' className='w-full h-full object-cover' />
                )}
              </div>

              <div className='p-4'>
                <div className='flex items-start gap-3 -mt-8 mb-3'>
                  <div className='w-12 h-12 rounded-xl border-4 border-[#1E1B2E] bg-purple-700 overflow-hidden flex-shrink-0'>
                    {community.avatar ? (
                      <img src={community.avatar} alt='' className='w-full h-full object-cover' />
                    ) : (
                      <span className='w-full h-full flex items-center justify-center text-white font-bold'>
                        {community.name[0].toUpperCase()}
                      </span>
                    )}
                  </div>
                </div>

                <div className='flex items-start justify-between gap-2 mb-2'>
                  <h3 className='text-white font-semibold text-sm leading-tight'>
                    {community.name}
                  </h3>
                  {community.isPrivate ? (
                    <Lock className='w-3.5 h-3.5 text-gray-500 flex-shrink-0' />
                  ) : (
                    <Globe className='w-3.5 h-3.5 text-green-500 flex-shrink-0' />
                  )}
                </div>

                {community.description && (
                  <p className='text-gray-400 text-xs mb-3 line-clamp-2'>
                    {community.description}
                  </p>
                )}

                {/* Owner */}
                <div className='flex items-center gap-2 mb-3'>
                  <Crown className='w-3.5 h-3.5 text-yellow-500' />
                  <div className='w-5 h-5 rounded-full bg-purple-700 overflow-hidden'>
                    {community.owner?.profilePicture ? (
                      <img src={community.owner.profilePicture} alt='' className='w-full h-full object-cover' />
                    ) : (
                      <span className='w-full h-full flex items-center justify-center text-white text-[10px] font-bold'>
                        {community.owner?.username?.[0]?.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className='text-gray-400 text-xs truncate'>
                    {community.owner?.username}
                  </span>
                </div>

                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-1 text-gray-500'>
                    <Users className='w-3.5 h-3.5' />
                    <span className='text-xs'>{community.memberCount} members</span>
                  </div>
                  <button
                    onClick={() => setConfirmDelete(community)}
                    className='flex items-center gap-1.5 px-3 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 text-xs font-medium rounded-lg transition'
                  >
                    <Trash2 className='w-3.5 h-3.5' />
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && !loading && (
        <div className='flex items-center justify-between mt-5'>
          <p className='text-gray-400 text-xs'>
            Page {page} of {totalPages} · {total} communities
          </p>
          <div className='flex gap-2'>
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className='p-2 text-gray-400 hover:text-white disabled:opacity-30 transition bg-[#1E1B2E] rounded-lg'
            >
              <ChevronLeft className='w-4 h-4' />
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className='p-2 text-gray-400 hover:text-white disabled:opacity-30 transition bg-[#1E1B2E] rounded-lg'
            >
              <ChevronRight className='w-4 h-4' />
            </button>
          </div>
        </div>
      )}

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
              <h3 className='text-white font-bold text-lg mb-2'>Delete Community</h3>
              <p className='text-gray-400 text-sm mb-5'>
                Are you sure you want to delete{' '}
                <span className='text-purple-400 font-semibold'>"{confirmDelete.name}"</span>?
                This will remove all channels and messages permanently.
              </p>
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

export default AdminCommunities