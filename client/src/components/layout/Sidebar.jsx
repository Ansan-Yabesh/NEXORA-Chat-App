import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Hash, Plus, Settings, LogOut, ChevronDown, ChevronRight,
  Search, Bell, X, Crown, Lock, Compass, MessageCircle, User
} from 'lucide-react'

import NexoraLogo from '../common/NexoraLogo.jsx'
import UserAvatar from '../common/UserAvatar.jsx'

// Stores & API
import useCommunityStore from '../../store/communityStore.js'
import useAuthStore from '../../store/authStore.js'
import useNotificationStore from '../../store/notificationStore.js'
import useDMStore from '../../store/dmStore.js'
import { logoutUser } from '../../api/auth.api.js'
import { getConversations } from '../../api/dm.api.js'

// Components & Modals
import CreateCommunityModal from '../community/CreateCommunityModal.jsx'
import NotificationPanel from '../notification/NotificationPanel.jsx'
import UserStatusModal from '../profile/UserStatusModal.jsx'
import NewDMModal from '../dm/NewDMModal.jsx'
import toast from 'react-hot-toast'

const Sidebar = ({
  channels, onClose, onChannelSelect,
  onDiscoverClick, onCommunityJoined, onDMSelect
}) => {
  const navigate = useNavigate()
  
  // Global State
  const { user, logout } = useAuthStore()
  const {
    myCommunities, activeCommunity, activeChannel,
    setActiveCommunity, setActiveChannel,
  } = useCommunityStore()
  const { unreadCount } = useNotificationStore()
  const {
    conversations, setConversations,
    activeConversation, setActiveConversation
  } = useDMStore()

  // Local UI State
  const [showCommunities, setShowCommunities] = useState(true)
  const [showDMs, setShowDMs] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [showNewDM, setShowNewDM] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchConversations()
  }, [])

  const fetchConversations = async () => {
    try {
      const res = await getConversations()
      setConversations(res.data)
    } catch (err) {
      console.error('Failed to fetch conversations:', err)
    }
  }

  const filteredChannels = channels.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Handlers
  const handleLogout = async () => {
    try { await logoutUser() } catch (_) {}
    logout()
    navigate('/login')
    toast.success('Logged out successfully')
  }

  const handleCommunitySelect = (community) => {
    setActiveCommunity(community)
    setActiveChannel(null)
    setActiveConversation(null)
  }

  const handleChannelSelect = (channel) => {
    setActiveChannel(channel)
    onChannelSelect?.()
  }

  const handleDMSelect = (conversation) => {
    setActiveConversation(conversation)
    onDMSelect?.()
  }

  const totalDMUnread = conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)

  return (
    <>
      <div className='h-full bg-[#12101F] flex flex-col border-r border-purple-900/30'>

        {/* Header */}
        <div className='flex items-center justify-between px-4 py-4 border-b border-purple-900/30'>
          <NexoraLogo size='md' animate={true} />
          <div className='flex items-center gap-1'>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className='relative p-2 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'
            >
              <Bell className='w-5 h-5' />
              {unreadCount > 0 && (
                <span className='absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold'>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            <button onClick={onClose}
              className='p-2 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition lg:hidden'>
              <X className='w-5 h-5' />
            </button>
          </div>
        </div>

        {/* Notification Panel Overlay */}
        <AnimatePresence>
          {showNotifications && (
            <NotificationPanel onClose={() => setShowNotifications(false)} />
          )}
        </AnimatePresence>

        {/* Scrollable Content */}
        <div className='flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-900'>

          {/* Communities Section */}
          <div className='px-4 pt-4 pb-2'>
            <div className='flex items-center justify-between mb-2'>
              <button
                onClick={() => setShowCommunities(!showCommunities)}
                className='flex items-center gap-1 text-gray-400 hover:text-white text-xs font-semibold uppercase tracking-wider transition'
              >
                {showCommunities ? <ChevronDown className='w-3 h-3' /> : <ChevronRight className='w-3 h-3' />}
                Communities
              </button>
              <div className='flex items-center gap-1'>
                <button onClick={onDiscoverClick}
                  className='p-1 text-gray-400 hover:text-purple-400 transition' title='Discover'>
                  <Compass className='w-4 h-4' />
                </button>
                <button onClick={() => setShowCreateModal(true)}
                  className='p-1 text-gray-400 hover:text-purple-400 transition' title='Create'>
                  <Plus className='w-4 h-4' />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {showCommunities && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className='space-y-1'
                >
                  {myCommunities.length === 0 ? (
                    <p className='text-gray-600 text-xs px-2 py-2'>No communities yet</p>
                  ) : (
                    myCommunities.map((community) => (
                      <button
                        key={community._id}
                        onClick={() => handleCommunitySelect(community)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition text-left ${
                          activeCommunity?._id === community._id
                            ? 'bg-purple-600/30 text-white'
                            : 'text-gray-400 hover:bg-purple-600/10 hover:text-white'
                        }`}
                      >
                        <div className='w-8 h-8 rounded-xl bg-purple-700 flex-shrink-0 overflow-hidden'>
                          {community.avatar ? (
                            <img src={community.avatar} alt='' className='w-full h-full object-cover' />
                          ) : (
                            <span className='w-full h-full flex items-center justify-center text-white text-sm font-bold'>
                              {community.name[0].toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className='flex-1 min-w-0'>
                          <div className='flex items-center gap-1'>
                            <span className='truncate text-sm font-medium'>{community.name}</span>
                            {community.isPrivate && <Lock className='w-3 h-3 text-gray-500 flex-shrink-0' />}
                          </div>
                          <p className='text-xs text-gray-500'>{community.memberCount} members</p>
                        </div>
                      </button>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Channels Section (Only visible if a community is active) */}
          {activeCommunity && (
            <div className='px-4 pt-2 pb-3'>
              <p className='text-gray-400 text-xs font-semibold uppercase tracking-wider mb-2'>
                Channels
              </p>
              {channels.length > 4 && (
                <div className='relative mb-2'>
                  <Search className='w-3 h-3 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500' />
                  <input
                    type='text'
                    placeholder='Search channels...'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className='w-full bg-[#1E1B2E] text-white text-xs rounded-lg pl-8 pr-3 py-2 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-600'
                  />
                </div>
              )}
              <div className='space-y-0.5'>
                {filteredChannels.map((channel) => (
                  <button
                    key={channel._id}
                    onClick={() => handleChannelSelect(channel)}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg transition text-left ${
                      activeChannel?._id === channel._id
                        ? 'bg-purple-600/30 text-white'
                        : 'text-gray-400 hover:bg-purple-600/10 hover:text-white'
                    }`}
                  >
                    <Hash className='w-4 h-4 flex-shrink-0' />
                    <span className='truncate text-sm'>{channel.name}</span>
                    {channel.isDefault && (
                      <span className='ml-auto text-[10px] text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded'>
                        default
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* DMs Section */}
          <div className='px-4 pt-2 pb-4'>
            <div className='flex items-center justify-between mb-2'>
              <button
                onClick={() => setShowDMs(!showDMs)}
                className='flex items-center gap-1 text-gray-400 hover:text-white text-xs font-semibold uppercase tracking-wider transition'
              >
                {showDMs ? <ChevronDown className='w-3 h-3' /> : <ChevronRight className='w-3 h-3' />}
                Direct Messages
                {totalDMUnread > 0 && (
                  <span className='ml-1 w-4 h-4 bg-purple-600 rounded-full text-[10px] text-white flex items-center justify-center'>
                    {totalDMUnread}
                  </span>
                )}
              </button>
              <button
                onClick={() => setShowNewDM(true)}
                className='p-1 text-gray-400 hover:text-purple-400 transition'
                title='New DM'
              >
                <Plus className='w-4 h-4' />
              </button>
            </div>

            <AnimatePresence>
              {showDMs && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className='space-y-0.5'
                >
                  {conversations.length === 0 ? (
                    <p className='text-gray-600 text-xs px-2 py-2'>No DMs yet</p>
                  ) : (
                    conversations.map((conv) => (
                      <button
                        key={conv.conversationId}
                        onClick={() => handleDMSelect(conv)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl transition text-left ${
                          activeConversation?.conversationId === conv.conversationId
                            ? 'bg-purple-600/30 text-white'
                            : 'text-gray-400 hover:bg-purple-600/10 hover:text-white'
                        }`}
                      >
                        {/* Replaced manual relative div and status circle with UserAvatar */}
                        <UserAvatar 
                          user={conv.otherUser} 
                          size='sm' 
                          showOnline={conv.otherUser?.isOnline} 
                        />
                        
                        <div className='flex-1 min-w-0'>
                          <div className='flex items-center justify-between'>
                            <span className='text-sm font-medium truncate'>
                              {conv.otherUser?.username}
                            </span>
                            {conv.unreadCount > 0 && (
                              <span className='w-4 h-4 bg-purple-600 rounded-full text-[10px] text-white flex items-center justify-center flex-shrink-0'>
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                          <p className='text-xs text-gray-500 truncate'>
                            {conv.lastMessage?.text?.slice(0, 30)}
                            {conv.lastMessage?.text?.length > 30 ? '...' : ''}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* User Footer */}
        <div className='px-4 py-3 border-t border-purple-900/30 bg-[#0F0D1A]'>
          <div className='flex items-center gap-3'>
            
            {/* Replaced manual avatar div with the new component */}
            <UserAvatar user={user} size='sm' showOnline={true} />

            <div className='flex-1 min-w-0'>
              <p className='text-white text-sm font-semibold truncate'>{user?.username}</p>
              <button
                onClick={() => setShowStatusModal(true)}
                className='text-gray-500 text-xs truncate hover:text-purple-400 transition text-left w-full'
              >
                {user?.status || '🟢 Online'}
              </button>
            </div>

            <div className='flex items-center gap-1'>
              <button
                onClick={() => navigate('/profile')}
                className='p-1.5 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'
                title='Profile'
              >
                <User className='w-4 h-4' />
              </button>
              <button
                onClick={handleLogout}
                className='p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition'
                title='Logout'
              >
                <LogOut className='w-4 h-4' />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals Section */}
      <AnimatePresence>
        {showCreateModal && (
          <CreateCommunityModal onClose={() => setShowCreateModal(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showStatusModal && (
          <UserStatusModal onClose={() => setShowStatusModal(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showNewDM && (
          <NewDMModal
            onClose={() => setShowNewDM(false)}
            onSelectUser={(conv) => {
              handleDMSelect(conv)
              setShowNewDM(false)
            }}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export default Sidebar