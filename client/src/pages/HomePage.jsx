import { useState, useEffect } from 'react'
import Sidebar from '../components/layout/Sidebar.jsx'
import RightPanel from '../components/layout/RightPanel.jsx'
import ChatWindow from '../components/chat/ChatWindow.jsx'
import DMWindow from '../components/dm/DMWindow.jsx'
import DiscoverPage from './DiscoverPage.jsx'
import useCommunityStore from '../store/communityStore.js'
import useDMStore from '../store/dmStore.js'
import useAuthStore from '../store/authStore.js'
import { getMyCommunities } from '../api/community.api.js'
import { getChannels } from '../api/channel.api.js'
import { Hash, MessageSquare, Compass } from 'lucide-react'

const HomePage = () => {
  const { user } = useAuthStore()
  const {
    myCommunities, setMyCommunities,
    activeCommunity, setActiveCommunity,
    activeChannel, setActiveChannel,
  } = useCommunityStore()
  const { activeConversation } = useDMStore()

  const [channels, setChannels] = useState([])
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [rightPanelOpen, setRightPanelOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showDiscover, setShowDiscover] = useState(false)
  const [activeView, setActiveView] = useState('chat') // 'chat' | 'dm'

  useEffect(() => {
    fetchMyCommunities()
  }, [])

  useEffect(() => {
    if (activeCommunity) fetchChannels(activeCommunity._id)
  }, [activeCommunity])

  const fetchMyCommunities = async () => {
    try {
      const res = await getMyCommunities()
      setMyCommunities(res.data)
      if (res.data.length > 0) setActiveCommunity(res.data[0])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchChannels = async (communityId) => {
    try {
      const res = await getChannels(communityId)
      setChannels(res.data)
      if (res.data.length > 0) setActiveChannel(res.data[0])
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center'>
        <div className='flex flex-col items-center gap-4'>
          <div className='w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
          <p className='text-purple-400 animate-pulse'>Loading Nexora...</p>
        </div>
      </div>
    )
  }

  const renderMain = () => {
    if (showDiscover) return (
      <DiscoverPage
        onBack={() => setShowDiscover(false)}
        onJoined={fetchMyCommunities}
      />
    )
    if (activeView === 'dm' && activeConversation) return (
      <DMWindow />
    )
    if (activeChannel) return (
      <ChatWindow channel={activeChannel} community={activeCommunity} />
    )
    return (
      <EmptyState
        hasCommunities={myCommunities.length > 0}
        onDiscover={() => setShowDiscover(true)}
      />
    )
  }

  return (
    <div className='flex h-screen bg-[#0F0F1A] overflow-hidden'>

      {/* Mobile Overlays */}
      {sidebarOpen && (
        <div className='fixed inset-0 bg-black/60 z-40 lg:hidden'
          onClick={() => setSidebarOpen(false)} />
      )}
      {rightPanelOpen && (
        <div className='fixed inset-0 bg-black/60 z-40 lg:hidden'
          onClick={() => setRightPanelOpen(false)} />
      )}

      {/* Left Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 lg:z-auto
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        w-72 flex-shrink-0
      `}>
        <Sidebar
          channels={channels}
          onClose={() => setSidebarOpen(false)}
          onChannelSelect={() => { setSidebarOpen(false); setActiveView('chat') }}
          onDiscoverClick={() => { setShowDiscover(true); setSidebarOpen(false) }}
          onCommunityJoined={fetchMyCommunities}
          onDMSelect={() => { setActiveView('dm'); setSidebarOpen(false) }}
        />
      </div>

      {/* Main Content */}
      <div className='flex flex-col flex-1 min-w-0'>

        {/* Mobile Topbar */}
        <div className='flex items-center justify-between px-4 py-3 bg-[#1E1B2E] border-b border-purple-900/40 lg:hidden'>
          <button onClick={() => setSidebarOpen(true)}
            className='text-gray-400 hover:text-white transition p-1'>
            <svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M4 6h16M4 12h16M4 18h16' />
            </svg>
          </button>
          <div className='flex items-center gap-2'>
            {activeView === 'dm' && activeConversation ? (
              <>
                <div className='w-5 h-5 rounded-full bg-purple-700 overflow-hidden'>
                  {activeConversation.otherUser?.profilePicture ? (
                    <img src={activeConversation.otherUser.profilePicture} alt='' className='w-full h-full object-cover' />
                  ) : (
                    <span className='w-full h-full flex items-center justify-center text-white text-[10px] font-bold'>
                      {activeConversation.otherUser?.username?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
                <span className='text-white font-semibold text-sm truncate max-w-[140px]'>
                  {activeConversation.otherUser?.username}
                </span>
              </>
            ) : (
              <>
                <Hash className='w-4 h-4 text-purple-400' />
                <span className='text-white font-semibold text-sm truncate max-w-[140px]'>
                  {activeChannel?.name || 'Nexora'}
                </span>
              </>
            )}
          </div>
          <button onClick={() => setRightPanelOpen(true)}
            className='text-gray-400 hover:text-white transition p-1'>
            <svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' />
            </svg>
          </button>
        </div>

        {/* Main View */}
        <div className='flex-1 min-h-0'>
          {renderMain()}
        </div>
      </div>

      {/* Right Panel — only for community chat */}
      {activeView === 'chat' && !showDiscover && (
        <div className={`
          fixed lg:static inset-y-0 right-0 z-50 lg:z-auto
          transform transition-transform duration-300 ease-in-out
          ${rightPanelOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
          w-72 flex-shrink-0
        `}>
          <RightPanel
            community={activeCommunity}
            onClose={() => setRightPanelOpen(false)}
          />
        </div>
      )}
    </div>
  )
}

const EmptyState = ({ hasCommunities, onDiscover }) => (
  <div className='flex flex-col items-center justify-center h-full text-center px-4'>
    <div className='w-16 h-16 sm:w-20 sm:h-20 bg-purple-600/20 rounded-full flex items-center justify-center mb-4'>
      <MessageSquare className='w-8 h-8 sm:w-10 sm:h-10 text-purple-400' />
    </div>
    <h3 className='text-white text-lg sm:text-xl font-bold mb-2'>
      {hasCommunities ? 'Select a channel' : 'Welcome to Nexora! 👋'}
    </h3>
    <p className='text-gray-400 text-sm max-w-xs mb-6'>
      {hasCommunities
        ? 'Pick a channel from the sidebar to start chatting'
        : 'Discover communities and start connecting with people!'}
    </p>
    {!hasCommunities && (
      <button
        onClick={onDiscover}
        className='flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-3 rounded-xl transition'
      >
        <Compass className='w-5 h-5' />
        Discover Communities
      </button>
    )}
  </div>
)

export default HomePage