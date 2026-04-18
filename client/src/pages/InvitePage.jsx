import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock, Users, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { previewInvite, joinViaInvite } from '../api/invite.api.js'
import useAuthStore from '../store/authStore.js'
import useCommunityStore from '../store/communityStore.js'
import { getMyCommunities } from '../api/community.api.js'

const InvitePage = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { setMyCommunities, setActiveCommunity } = useCommunityStore()

  const [community, setCommunity] = useState(null)
  const [expiry, setExpiry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isAuthenticated) {
      // Save invite token in sessionStorage — redirect after login
      sessionStorage.setItem('pendingInvite', token)
      navigate(`/login?redirect=/invite/${token}`)
      return
    }
    fetchPreview()
  }, [])

  const fetchPreview = async () => {
    try {
      const res = await previewInvite(token)
      setCommunity(res.data.community)
      setExpiry(res.data.expiresAt)
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired invite link')
    } finally {
      setLoading(false)
    }
  }

  const handleJoin = async () => {
    setJoining(true)
    try {
      const res = await joinViaInvite(token)

      if (res.data.alreadyMember) {
        toast.success(`You're already in ${community.name}!`)
      } else {
        toast.success(`Joined ${community.name}! 💜`)
      }

      // Refresh communities and navigate home
      const commRes = await getMyCommunities()
      setMyCommunities(commRes.data)

      // Set the joined community as active
      const joined = commRes.data.find((c) => c._id === res.data.community._id)
      if (joined) setActiveCommunity(joined)

      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join')
    } finally {
      setJoining(false)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center'>
        <div className='w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
      </div>
    )
  }

  if (error) {
    return (
      <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center px-4'>
        <div className='text-center'>
          <div className='w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4'>
            <Lock className='w-8 h-8 text-red-400' />
          </div>
          <h2 className='text-white font-bold text-xl mb-2'>Invalid Invite</h2>
          <p className='text-gray-400 text-sm mb-6'>{error}</p>
          <button
            onClick={() => navigate('/')}
            className='bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-3 rounded-xl transition'
          >
            Go Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center px-4 py-8 relative overflow-hidden'>
      <div className='absolute w-64 h-64 sm:w-96 sm:h-96 bg-purple-700 rounded-full blur-3xl opacity-10 -top-20 -left-20 pointer-events-none' />
      <div className='absolute w-48 h-48 sm:w-72 sm:h-72 bg-purple-500 rounded-full blur-3xl opacity-10 -bottom-10 -right-10 pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className='w-full max-w-sm sm:max-w-md bg-[#1E1B2E] rounded-2xl overflow-hidden shadow-2xl border border-purple-900 relative z-10'
      >
        {/* Cover */}
        <div className='w-full h-24 sm:h-32 bg-gradient-to-r from-purple-900 to-purple-600'>
          {community?.coverPhoto && (
            <img
              src={community.coverPhoto}
              alt='cover'
              className='w-full h-full object-cover'
            />
          )}
        </div>

        <div className='px-6 pb-6'>
          {/* Avatar */}
          <div className='w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-4 border-[#1E1B2E] bg-purple-700 overflow-hidden -mt-7 sm:-mt-8 mb-4'>
            {community?.avatar ? (
              <img
                src={community.avatar}
                alt='avatar'
                className='w-full h-full object-cover'
              />
            ) : (
              <div className='w-full h-full flex items-center justify-center text-white text-xl font-bold'>
                {community?.name?.[0]?.toUpperCase()}
              </div>
            )}
          </div>

          <p className='text-purple-400 text-xs sm:text-sm font-medium mb-1'>
            You've been invited to join
          </p>
          <h2 className='text-xl sm:text-2xl font-bold text-white mb-2'>
            {community?.name}
          </h2>

          {community?.description && (
            <p className='text-gray-400 text-xs sm:text-sm mb-3'>
              {community.description}
            </p>
          )}

          <div className='flex items-center gap-3 mb-6'>
            <div className='flex items-center gap-1.5'>
              <Users className='w-4 h-4 text-gray-400' />
              <span className='text-gray-400 text-xs sm:text-sm'>
                {community?.memberCount} member{community?.memberCount !== 1 ? 's' : ''}
              </span>
            </div>
            <div className='flex items-center gap-1.5'>
              <Lock className='w-4 h-4 text-purple-400' />
              <span className='text-purple-400 text-xs sm:text-sm'>
                Private Community
              </span>
            </div>
          </div>

          {expiry && (
            <p className='text-gray-600 text-xs mb-4'>
              ⏰ Invite expires {new Date(expiry).toLocaleDateString()}
            </p>
          )}

          <div className='flex flex-col sm:flex-row gap-3'>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleJoin}
              disabled={joining}
              className='flex-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm sm:text-base'
            >
              {joining ? (
                <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
              ) : (
                <>
                  <Check className='w-4 h-4' />
                  Accept Invite
                </>
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate('/')}
              className='flex-1 bg-[#2D2B3D] hover:bg-[#353346] text-gray-300 font-semibold py-3 rounded-xl transition text-sm sm:text-base'
            >
              Decline
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default InvitePage