import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Users, MessageSquare, Building2, Mail,
  UserCheck, UserX, TrendingUp, Activity,
  RefreshCw,
} from 'lucide-react'
import { getStats } from '../../api/admin.api.js'
import { useSocket } from '../../context/SocketContext.jsx'

const StatCard = ({ icon: Icon, label, value, color, delay, updated }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className={`bg-[#1E1B2E] rounded-2xl p-4 sm:p-5 border transition-all duration-300 ${
      updated
        ? 'border-purple-500/60 shadow-lg shadow-purple-500/10'
        : 'border-purple-900/30 hover:border-purple-600/40'
    }`}
  >
    <div className='flex items-center justify-between mb-3'>
      <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
      </div>
      {updated && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className='w-2 h-2 rounded-full bg-purple-400'
        />
      )}
    </div>
    <p className='text-2xl sm:text-3xl font-bold text-white mb-1'>
      {value?.toLocaleString() ?? '—'}
    </p>
    <p className='text-gray-400 text-xs sm:text-sm'>{label}</p>
  </motion.div>
)

const AdminDashboard = () => {
  const socket = useSocket()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updatedKeys, setUpdatedKeys] = useState({})
  const [lastRefresh, setLastRefresh] = useState(null)

  useEffect(() => {
    fetchStats()
  }, [])

  // Real-time stat updates from socket
  useEffect(() => {
    if (!socket) return

    socket.on('stats_update', (newStats) => {
      setStats((prev) => {
        if (!prev) return prev

        const updated = {}
        Object.keys(newStats).forEach((key) => {
          if (prev[key] !== newStats[key]) updated[key] = true
        })

        // Flash updated cards
        setUpdatedKeys(updated)
        setTimeout(() => setUpdatedKeys({}), 2000)

        return { ...prev, ...newStats }
      })
      setLastRefresh(new Date())
    })

    socket.on('stats_update_message', () => {
      setStats((prev) => {
        if (!prev) return prev
        setUpdatedKeys({ totalMessages: true })
        setTimeout(() => setUpdatedKeys({}), 2000)
        return { ...prev, totalMessages: prev.totalMessages + 1 }
      })
    })

    return () => {
      socket.off('stats_update')
      socket.off('stats_update_message')
    }
  }, [socket])

  const fetchStats = async () => {
    setLoading(true)
    try {
      const res = await getStats()
      setStats(res.data)
      setLastRefresh(new Date())
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className='flex items-center justify-center h-full min-h-96'>
        <div className='flex flex-col items-center gap-3'>
          <div className='w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin' />
          <p className='text-purple-400 text-sm animate-pulse'>Loading dashboard...</p>
        </div>
      </div>
    )
  }

  const statCards = [
    { icon: Users, label: 'Total Users', value: stats?.totalUsers, color: 'bg-purple-600', key: 'totalUsers', delay: 0 },
    { icon: Building2, label: 'Communities', value: stats?.totalCommunities, color: 'bg-blue-600', key: 'totalCommunities', delay: 0.05 },
    { icon: MessageSquare, label: 'Total Messages', value: stats?.totalMessages, color: 'bg-green-600', key: 'totalMessages', delay: 0.1 },
    { icon: Mail, label: 'Direct Messages', value: stats?.totalDMs, color: 'bg-orange-600', key: 'totalDMs', delay: 0.15 },
    { icon: UserCheck, label: 'Online Now', value: stats?.onlineUsers, color: 'bg-emerald-600', key: 'onlineUsers', delay: 0.2 },
    { icon: UserX, label: 'Blocked Users', value: stats?.blockedUsers, color: 'bg-red-600', key: 'blockedUsers', delay: 0.25 },
    { icon: TrendingUp, label: 'New Today', value: stats?.newUsersToday, color: 'bg-pink-600', key: 'newUsersToday', delay: 0.3 },
    { icon: Activity, label: 'New This Week', value: stats?.newUsersThisWeek, color: 'bg-violet-600', key: 'newUsersThisWeek', delay: 0.35 },
  ]

  return (
    <div className='p-4 sm:p-6 lg:p-8'>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className='flex items-start justify-between mb-6'
      >
        <div>
          <h1 className='text-white font-bold text-xl sm:text-2xl'>Dashboard</h1>
          <p className='text-gray-400 text-sm mt-1'>
            Live overview of Nexora platform
          </p>
        </div>
        <div className='flex items-center gap-2'>
          {lastRefresh && (
            <span className='text-gray-600 text-xs hidden sm:block'>
              Updated {lastRefresh.toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={fetchStats}
            className='p-2 text-gray-400 hover:text-purple-400 hover:bg-purple-600/20 rounded-xl transition'
            title='Refresh'
          >
            <RefreshCw className='w-4 h-4' />
          </button>
        </div>
      </motion.div>

      {/* Live indicator */}
      <div className='flex items-center gap-2 mb-5'>
        <motion.div
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className='w-2 h-2 rounded-full bg-green-400'
        />
        <span className='text-green-400 text-xs font-medium'>Live updates enabled</span>
      </div>

      {/* Stat Cards */}
      <div className='grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8'>
        {statCards.map((card) => (
          <StatCard
            key={card.key}
            icon={card.icon}
            label={card.label}
            value={card.value}
            color={card.color}
            delay={card.delay}
            updated={!!updatedKeys[card.key]}
          />
        ))}
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6'>

        {/* Top Communities */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className='bg-[#1E1B2E] rounded-2xl p-5 border border-purple-900/30'
        >
          <h3 className='text-white font-semibold text-sm sm:text-base mb-4 flex items-center gap-2'>
            <Building2 className='w-4 h-4 text-purple-400' />
            Top Communities
          </h3>
          <div className='space-y-3'>
            {!stats?.topCommunities?.length ? (
              <p className='text-gray-500 text-sm text-center py-4'>No communities yet</p>
            ) : (
              stats.topCommunities.map((community, index) => (
                <div key={community._id} className='flex items-center gap-3 group'>
                  <span className='text-purple-400 text-xs font-bold w-4 flex-shrink-0'>
                    {index + 1}
                  </span>
                  <div className='w-8 h-8 rounded-lg bg-purple-700 overflow-hidden flex-shrink-0'>
                    {community.avatar ? (
                      <img src={community.avatar} alt='' className='w-full h-full object-cover' />
                    ) : (
                      <span className='w-full h-full flex items-center justify-center text-white text-xs font-bold'>
                        {community.name[0].toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-white text-sm truncate font-medium'>{community.name}</p>
                  </div>
                  <span className='text-gray-500 text-xs flex-shrink-0'>
                    {community.memberCount?.toLocaleString()} members
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Recent Users */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className='bg-[#1E1B2E] rounded-2xl p-5 border border-purple-900/30'
        >
          <h3 className='text-white font-semibold text-sm sm:text-base mb-4 flex items-center gap-2'>
            <Users className='w-4 h-4 text-purple-400' />
            Recent Registrations
          </h3>
          <div className='space-y-2.5'>
            {!stats?.recentUsers?.length ? (
              <p className='text-gray-500 text-sm text-center py-4'>No users yet</p>
            ) : (
              stats.recentUsers.map((user) => (
                <div key={user._id} className='flex items-center gap-3'>
                  <div className='relative flex-shrink-0'>
                    <div className='w-8 h-8 rounded-full bg-purple-700 overflow-hidden'>
                      {user.profilePicture ? (
                        <img src={user.profilePicture} alt='' className='w-full h-full object-cover' />
                      ) : (
                        <span className='w-full h-full flex items-center justify-center text-white text-xs font-bold'>
                          {user.username[0].toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#1E1B2E] ${
                      user.isOnline ? 'bg-green-400' : 'bg-gray-600'
                    }`} />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-white text-sm truncate font-medium'>{user.username}</p>
                    <p className='text-gray-500 text-xs truncate'>{user.email}</p>
                  </div>
                  <span className='text-gray-600 text-xs flex-shrink-0'>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Message Activity Chart */}
        {stats?.messageActivity?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className='bg-[#1E1B2E] rounded-2xl p-5 border border-purple-900/30 lg:col-span-2'
          >
            <h3 className='text-white font-semibold text-sm sm:text-base mb-4 flex items-center gap-2'>
              <Activity className='w-4 h-4 text-purple-400' />
              Message Activity — Last 7 Days
            </h3>
            <div className='flex items-end gap-1.5 sm:gap-2 h-28 sm:h-32'>
              {(() => {
                const max = Math.max(...stats.messageActivity.map((d) => d.count), 1)
                return stats.messageActivity.map((day) => (
                  <div key={day._id} className='flex-1 flex flex-col items-center gap-1 group'>
                    <span className='text-gray-500 text-[10px] opacity-0 group-hover:opacity-100 transition'>
                      {day.count}
                    </span>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max((day.count / max) * 100, 4)}%` }}
                      transition={{ duration: 0.6, delay: 0.1 }}
                      className='w-full bg-purple-600 hover:bg-purple-500 rounded-t-md transition-colors cursor-pointer'
                      title={`${day._id}: ${day.count} messages`}
                    />
                    <span className='text-gray-600 text-[10px] truncate w-full text-center'>
                      {day._id.slice(5)}
                    </span>
                  </div>
                ))
              })()}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard