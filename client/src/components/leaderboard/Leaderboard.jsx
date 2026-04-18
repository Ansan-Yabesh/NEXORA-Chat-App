import { useEffect, useState } from 'react'
import { Trophy } from 'lucide-react'
import { useSocket } from '../../context/SocketContext.jsx'

const Leaderboard = ({ communityId, members = [] }) => {
  const socket = useSocket()
  const [leaders, setLeaders] = useState([])

  // Build leaderboard whenever members list changes
  useEffect(() => {
    if (members.length > 0) {
      buildLeaderboard(members)
    }
  }, [members])

  // Real-time message count update
  useEffect(() => {
    if (!socket || !communityId) return

    const handleLeaderboardUpdate = ({ communityId: updatedId, userId, messageCount }) => {
      if (updatedId !== communityId.toString()) return

      setLeaders((prev) => {
        const updated = prev.map((leader) =>
          leader._id === userId
            ? { ...leader, messageCount }
            : leader
        )
        // Re-sort after update
        return [...updated].sort((a, b) => (b.messageCount || 0) - (a.messageCount || 0))
      })
    }

    socket.on('leaderboard_update', handleLeaderboardUpdate)

    return () => {
      socket.off('leaderboard_update', handleLeaderboardUpdate)
    }
  }, [socket, communityId])

  const buildLeaderboard = (memberList) => {
    const sorted = [...memberList]
      .sort((a, b) => (b.messageCount || 0) - (a.messageCount || 0))
      .slice(0, 5)
    setLeaders(sorted)
  }

  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣']

  if (leaders.length === 0) return null

  return (
    <div className='mb-4'>
      <div className='flex items-center gap-2 mb-3'>
        <Trophy className='w-4 h-4 text-yellow-500' />
        <p className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>
          Leaderboard
        </p>
      </div>
      <div className='space-y-1.5'>
        {leaders.map((member, index) => (
          <div
            key={member._id}
            className='flex items-center gap-2 px-2 py-1.5 rounded-lg bg-purple-600/5 hover:bg-purple-600/10 transition'
          >
            <span className='text-sm w-5 text-center flex-shrink-0'>
              {medals[index]}
            </span>
            <div
              className='w-6 h-6 rounded-full bg-purple-700 overflow-hidden flex-shrink-0'
              style={member.isOnline ? {
                boxShadow: '0 0 0 1.5px #7C3AED, 0 0 6px rgba(124,58,237,0.5)',
              } : {}}
            >
              {member.profilePicture ? (
                <img src={member.profilePicture} alt='' className='w-full h-full object-cover' />
              ) : (
                <span className='w-full h-full flex items-center justify-center text-white text-[10px] font-bold'>
                  {member.username?.[0]?.toUpperCase()}
                </span>
              )}
            </div>
            {/* Show name only */}
            <span className='text-gray-300 text-xs flex-1 truncate font-medium'>
              {member.username}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Leaderboard