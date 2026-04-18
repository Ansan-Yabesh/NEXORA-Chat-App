import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Search, Users, Lock, ArrowLeft, Plus, Check } from 'lucide-react'
import { getCommunities, joinCommunity, getMyCommunities } from '../api/community.api.js'
import useCommunityStore from '../store/communityStore.js'
import toast from 'react-hot-toast'

const DiscoverPage = ({ onBack, onJoined }) => {
  const { myCommunities, setActiveCommunity } = useCommunityStore()
  const [communities, setCommunities] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [joiningId, setJoiningId] = useState(null)

  useEffect(() => {
    fetchCommunities()
  }, [search])

  const fetchCommunities = async () => {
    try {
      const res = await getCommunities(search)
      setCommunities(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleJoin = async (community) => {
    setJoiningId(community._id)
    try {
      await joinCommunity(community._id)
      toast.success(`Joined ${community.name}! 💜`)
      onJoined?.()
      onBack?.()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join')
    } finally {
      setJoiningId(null)
    }
  }

  const isJoined = (id) => myCommunities.some((c) => c._id === id)

  return (
    <div className='h-full bg-[#0F0F1A] flex flex-col'>

      {/* Header */}
      <div className='flex items-center gap-3 px-4 sm:px-6 py-4 bg-[#1E1B2E] border-b border-purple-900/40 flex-shrink-0'>
        <button
          onClick={onBack}
          className='p-2 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'
        >
          <ArrowLeft className='w-5 h-5' />
        </button>
        <div>
          <h2 className='text-white font-bold text-base sm:text-lg'>
            Discover Communities
          </h2>
          <p className='text-gray-400 text-xs hidden sm:block'>
            Find and join public communities
          </p>
        </div>
      </div>

      {/* Search */}
      <div className='px-4 sm:px-6 py-4 flex-shrink-0'>
        <div className='relative'>
          <Search className='w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-500' />
          <input
            type='text'
            placeholder='Search communities...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className='w-full bg-[#1E1B2E] text-white text-sm rounded-xl pl-11 pr-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
          />
        </div>
      </div>

      {/* Communities List */}
      <div className='flex-1 overflow-y-auto px-4 sm:px-6 pb-6'>
        {loading ? (
          <div className='flex items-center justify-center py-20'>
            <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
          </div>
        ) : communities.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-20 text-center'>
            <Search className='w-12 h-12 text-gray-600 mb-3' />
            <p className='text-gray-400 text-sm'>No communities found</p>
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
            {communities.map((community) => (
              <CommunityCard
                key={community._id}
                community={community}
                joined={isJoined(community._id)}
                joining={joiningId === community._id}
                onJoin={() => handleJoin(community)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const CommunityCard = ({ community, joined, joining, onJoin }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className='bg-[#1E1B2E] rounded-2xl overflow-hidden border border-purple-900/30 hover:border-purple-600/40 transition group'
  >
    {/* Cover */}
    <div className='w-full h-16 bg-gradient-to-r from-purple-900 to-purple-700 relative'>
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
            <span className='w-full h-full flex items-center justify-center text-white font-bold text-lg'>
              {community.name[0].toUpperCase()}
            </span>
          )}
        </div>
      </div>

      <div className='flex items-start justify-between gap-2 mb-2'>
        <h3 className='text-white font-semibold text-sm leading-tight'>
          {community.name}
        </h3>
        {community.isPrivate && (
          <Lock className='w-3.5 h-3.5 text-gray-500 flex-shrink-0 mt-0.5' />
        )}
      </div>

      {community.description && (
        <p className='text-gray-400 text-xs mb-3 line-clamp-2'>
          {community.description}
        </p>
      )}

      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-1 text-gray-500'>
          <Users className='w-3.5 h-3.5' />
          <span className='text-xs'>{community.memberCount} members</span>
        </div>

        {joined ? (
          <div className='flex items-center gap-1 text-green-400 text-xs font-medium'>
            <Check className='w-3.5 h-3.5' />
            Joined
          </div>
        ) : (
          <button
            onClick={onJoin}
            disabled={joining}
            className='flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition disabled:opacity-50'
          >
            {joining ? (
              <div className='w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin' />
            ) : (
              <Plus className='w-3 h-3' />
            )}
            {joining ? 'Joining...' : 'Join'}
          </button>
        )}
      </div>
    </div>
  </motion.div>
)

export default DiscoverPage