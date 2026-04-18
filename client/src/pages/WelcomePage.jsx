import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import useAuthStore from '../store/authStore.js'

const WelcomePage = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  useEffect(() => {
    const timer = setTimeout(() => {
      // Admin goes to admin panel, user goes home
      navigate(user?.role === 'admin' ? '/admin' : '/')
    }, 3000)
    return () => clearTimeout(timer)
  }, [navigate, user])

  return (
    <div className='min-h-screen bg-[#0F0F1A] flex flex-col items-center justify-center relative overflow-hidden'>
      <div className='absolute w-96 h-96 bg-purple-700 rounded-full blur-3xl opacity-20 top-10 left-10' />
      <div className='absolute w-72 h-72 bg-purple-500 rounded-full blur-3xl opacity-10 bottom-10 right-10' />

      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, type: 'spring' }}
        className='w-24 h-24 rounded-full border-4 border-purple-500 shadow-lg shadow-purple-500/50 overflow-hidden mb-6'
      >
        {user?.profilePicture ? (
          <img src={user.profilePicture} alt='profile' className='w-full h-full object-cover' />
        ) : (
          <div className='w-full h-full bg-purple-700 flex items-center justify-center text-white text-3xl font-bold'>
            {user?.username?.[0]?.toUpperCase()}
          </div>
        )}
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.7 }}
        className='text-4xl md:text-5xl font-bold text-white text-center'
      >
        Welcome back,{' '}
        <span className='text-purple-400'>{user?.username}!</span> 👋
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.6 }}
        className='text-gray-400 mt-4 text-lg text-center'
      >
        {user?.role === 'admin'
          ? 'Redirecting to Admin Panel... 👑'
          : 'Your communities are waiting... ✨'
        }
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className='flex gap-2 mt-10'
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.2 }}
            className='w-3 h-3 rounded-full bg-purple-500'
          />
        ))}
      </motion.div>
    </div>
  )
}

export default WelcomePage