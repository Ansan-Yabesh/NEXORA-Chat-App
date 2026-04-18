import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, ArrowLeft } from 'lucide-react'
import { forgotPassword } from '../api/auth.api.js'
import toast from 'react-hot-toast'

const ForgotPasswordPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) return toast.error('Please enter your email')
    setLoading(true)
    try {
      await forgotPassword(email.trim())
      toast.success('OTP sent to your email! 💜')
      navigate('/forgot-password/verify', { state: { email: email.trim() } })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center px-4 py-8 relative overflow-hidden'>
      <div className='absolute w-64 h-64 sm:w-96 sm:h-96 bg-purple-700 rounded-full blur-3xl opacity-10 -top-20 -left-20 pointer-events-none' />
      <div className='absolute w-48 h-48 sm:w-72 sm:h-72 bg-purple-500 rounded-full blur-3xl opacity-10 -bottom-10 -right-10 pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className='w-full max-w-sm sm:max-w-md bg-[#1E1B2E] rounded-2xl p-6 sm:p-8 shadow-2xl border border-purple-900 relative z-10'
      >
        {/* Back */}
        <Link
          to='/login'
          className='flex items-center gap-2 text-gray-400 hover:text-white transition text-sm mb-6'
        >
          <ArrowLeft className='w-4 h-4' />
          Back to Login
        </Link>

        {/* Header */}
        <div className='text-center mb-7'>
          <div className='w-14 h-14 bg-purple-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4'>
            <Mail className='w-7 h-7 text-purple-400' />
          </div>
          <h1 className='text-2xl sm:text-3xl font-bold text-white'>
            Forgot Password?
          </h1>
          <p className='text-gray-400 text-sm mt-2'>
            Enter your email and we'll send you an OTP to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label className='text-gray-300 text-xs sm:text-sm mb-1.5 block'>
              Email Address
            </label>
            <input
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='Enter your registered email'
              className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
              required
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type='submit'
            disabled={loading}
            className='w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 text-sm sm:text-base mt-2'
          >
            {loading ? 'Sending OTP...' : 'Send OTP 💜'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  )
}

export default ForgotPasswordPage