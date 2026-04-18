import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Bell, Check, X } from 'lucide-react'
import {
  getNotifications,
  markAllRead,
  markOneRead,
} from '../../api/notification.api.js'
import useNotificationStore from '../../store/notificationStore.js'
import { formatTime } from '../../utils/formatTime.js'

const NotificationPanel = ({ onClose }) => {
  const {
    notifications,
    unreadCount,
    setNotifications,
    markAllRead: markAllReadStore,
    markOneRead: markOneReadStore,
  } = useNotificationStore()

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      const res = await getNotifications()
      // API now returns { notifications, unreadCount }
      setNotifications(res.data.notifications, res.data.unreadCount)
    } catch (err) {
      console.error(err)
    }
  }

  const handleMarkAll = async () => {
    try {
      await markAllRead()
      // Update store — badge goes to 0
      markAllReadStore()
    } catch (err) {
      console.error(err)
    }
  }

  const handleMarkOne = async (id) => {
    try {
      await markOneRead(id)
      markOneReadStore(id)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className='absolute top-16 left-2 right-2 z-50 bg-[#1E1B2E] border border-purple-900/50 rounded-2xl shadow-2xl overflow-hidden'
    >
      {/* Header */}
      <div className='flex items-center justify-between px-4 py-3 border-b border-purple-900/40'>
        <div className='flex items-center gap-2'>
          <Bell className='w-4 h-4 text-purple-400' />
          <span className='text-white font-semibold text-sm'>
            Notifications
          </span>
          {unreadCount > 0 && (
            <span className='bg-purple-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full'>
              {unreadCount}
            </span>
          )}
        </div>
        <div className='flex items-center gap-2'>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              className='flex items-center gap-1 text-purple-400 hover:text-purple-300 text-xs transition'
            >
              <Check className='w-3 h-3' />
              Mark all read
            </button>
          )}
          <button
            onClick={onClose}
            className='p-1 text-gray-500 hover:text-white transition'
          >
            <X className='w-4 h-4' />
          </button>
        </div>
      </div>

      {/* Notification List */}
      <div className='max-h-80 overflow-y-auto'>
        {notifications.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-10'>
            <Bell className='w-8 h-8 text-gray-600 mb-2' />
            <p className='text-gray-500 text-sm'>No notifications yet</p>
          </div>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif._id}
              className={`flex items-start gap-3 px-4 py-3 border-b border-purple-900/20 hover:bg-purple-600/10 transition cursor-pointer ${
                !notif.isRead ? 'bg-purple-600/5' : ''
              }`}
              onClick={() => !notif.isRead && handleMarkOne(notif._id)}
            >
              {/* Avatar */}
              <div className='w-8 h-8 rounded-full bg-purple-700 overflow-hidden flex-shrink-0'>
                {notif.sender?.profilePicture ? (
                  <img
                    src={notif.sender.profilePicture}
                    alt=''
                    className='w-full h-full object-cover'
                  />
                ) : (
                  <span className='w-full h-full flex items-center justify-center text-white text-xs font-bold'>
                    {notif.sender?.username?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>

              {/* Content */}
              <div className='flex-1 min-w-0'>
                <p className='text-gray-300 text-xs leading-relaxed'>
                  {notif.message}
                </p>
                <p className='text-gray-600 text-[10px] mt-0.5'>
                  {formatTime(notif.createdAt)}
                </p>
              </div>

              {/* Unread dot */}
              {!notif.isRead && (
                <div className='w-2 h-2 rounded-full bg-purple-400 flex-shrink-0 mt-1' />
              )}
            </div>
          ))
        )}
      </div>
    </motion.div>
  )
}

export default NotificationPanel