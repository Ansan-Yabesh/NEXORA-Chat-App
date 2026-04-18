import { useEffect, useState } from 'react'
import { X, Crown, Settings } from 'lucide-react'
import { getCommunityById } from '../../api/community.api.js'
import useAuthStore from '../../store/authStore.js'
import useCommunityStore from '../../store/communityStore.js'
import Leaderboard from '../leaderboard/Leaderboard.jsx'
import CommunitySettingsModal from '../community/CommunitySettingsModal.jsx'
import UserAvatar from '../common/UserAvatar.jsx'
import { AnimatePresence } from 'framer-motion'

const RightPanel = ({ community, onClose }) => {
  const { user } = useAuthStore()
  const { updateActiveCommunityMembers } = useCommunityStore()
  const [members, setMembers] = useState([])
  const [showSettings, setShowSettings] = useState(false)

  const isOwner = community?.owner?._id === user?._id ||
    community?.owner === user?._id
  const isAdmin = user?.role === 'admin'
  const canManage = isOwner || isAdmin

  useEffect(() => {
    if (community?._id) fetchMembers()
  }, [community?._id])

  const fetchMembers = async () => {
    try {
      const res = await getCommunityById(community._id)
      const fetchedMembers = res.data.members || []
      setMembers(fetchedMembers)
      updateActiveCommunityMembers(fetchedMembers)
    } catch (err) {
      console.error(err)
    }
  }

  if (!community) return null

  const onlineMembers = members.filter((m) => m.isOnline)
  const offlineMembers = members.filter((m) => !m.isOnline)

  return (
    <>
      <div className='h-full bg-[#12101F] border-l border-purple-900/30 flex flex-col'>

        {/* Header */}
        <div className='flex items-center justify-between px-4 py-4 border-b border-purple-900/30'>
          <h3 className='text-white font-semibold text-sm'>Community Info</h3>
          <div className='flex items-center gap-1'>
            {canManage && (
              <button
                onClick={() => setShowSettings(true)}
                className='p-1.5 text-gray-400 hover:text-purple-400 hover:bg-purple-600/20 rounded-lg transition'
                title='Settings'
              >
                <Settings className='w-4 h-4' />
              </button>
            )}
            <button
              onClick={onClose}
              className='p-1.5 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition lg:hidden'
            >
              <X className='w-4 h-4' />
            </button>
          </div>
        </div>

        <div className='flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-900'>

          {/* Community Info — NO cover photo/banner (Fix 6) */}
          <div className='px-4 pt-4 pb-3'>
            <div className='flex items-center gap-3 mb-3'>
              {/* Community avatar — simple, no banner */}
              <div className='w-12 h-12 rounded-2xl bg-purple-700 overflow-hidden flex-shrink-0'>
                {community.avatar ? (
                  <img src={community.avatar} alt='' className='w-full h-full object-cover' />
                ) : (
                  <span className='w-full h-full flex items-center justify-center text-white font-bold text-lg'>
                    {community.name?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
              <div className='flex-1 min-w-0'>
                <h4 className='text-white font-bold text-sm'>{community.name}</h4>
                {community.description && (
                  <p className='text-gray-400 text-xs mt-0.5 line-clamp-2'>
                    {community.description}
                  </p>
                )}
              </div>
            </div>
            <div className='flex items-center gap-3 text-xs'>
              <div className='flex items-center gap-1.5'>
                <div className='w-2 h-2 rounded-full bg-green-400' />
                <span className='text-gray-400'>{onlineMembers.length} online</span>
              </div>
              <span className='text-gray-700'>•</span>
              <span className='text-gray-400'>{members.length} members</span>
            </div>
          </div>

          {/* Leaderboard */}
          <div className='px-4 pb-3'>
            <Leaderboard communityId={community._id} members={members} />
          </div>

          {/* Members */}
          <div className='px-4 pb-4'>
            {onlineMembers.length > 0 && (
              <div className='mb-3'>
                <p className='text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2'>
                  Online — {onlineMembers.length}
                </p>
                <div className='space-y-1'>
                  {onlineMembers.map((member) => (
                    <MemberItem
                      key={member._id}
                      member={member}
                      community={community}
                    />
                  ))}
                </div>
              </div>
            )}

            {offlineMembers.length > 0 && (
              <div>
                <p className='text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2'>
                  Offline — {offlineMembers.length}
                </p>
                <div className='space-y-1'>
                  {offlineMembers.map((member) => (
                    <MemberItem
                      key={member._id}
                      member={member}
                      community={community}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showSettings && (
          <CommunitySettingsModal
            community={community}
            onClose={() => setShowSettings(false)}
            onUpdated={() => { fetchMembers(); setShowSettings(false) }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

const MemberItem = ({ member, community }) => {
  const isOwner = community?.owner?._id === member._id ||
    community?.owner === member._id

  return (
    <div className='flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-purple-600/10 transition'>
      <UserAvatar user={member} size='sm' showOnline={true} />
      <div className='flex-1 min-w-0'>
        <div className='flex items-center gap-1'>
          <span className={`text-xs truncate ${
            member.isOnline ? 'text-gray-200' : 'text-gray-500'
          }`}>
            {member.username}
          </span>
          {isOwner && <Crown className='w-3 h-3 text-yellow-500 flex-shrink-0' />}
        </div>
        {member.status && member.isOnline && (
          <p className='text-[10px] text-gray-500 truncate'>{member.status}</p>
        )}
      </div>
    </div>
  )
}

export default RightPanel