import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, ArrowLeft, CheckCircle } from 'lucide-react'
import { resetPassword } from '../api/auth.api.js'
import toast from 'react-hot-toast'

const ResetPasswordPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email
  const resetToken = location.state?.resetToken

  const [form, setForm] = useState({ newPassword: '', confirmPassword: '' })
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!email || !resetToken) navigate('/forgot-password')
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.newPassword.length < 6)
      return toast.error('Password must be at least 6 characters')
    if (form.newPassword !== form.confirmPassword)
      return toast.error('Passwords do not match')

    setLoading(true)
    try {
      await resetPassword({
        email,
        resetToken,
        newPassword: form.newPassword,
      })
      setSuccess(true)
      toast.success('Password reset successfully! 💜')
      setTimeout(() => navigate('/login'), 2500)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center px-4'>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className='text-center'
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className='w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-5'
          >
            <CheckCircle className='w-10 h-10 text-green-400' />
          </motion.div>
          <h2 className='text-white font-bold text-2xl mb-2'>
            Password Reset!
          </h2>
          <p className='text-gray-400 text-sm'>
            Redirecting you to login...
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center px-4 py-8 relative overflow-hidden'>
      <div className='absolute w-64 h-64 sm:w-96 sm:h-96 bg-purple-700 rounded-full blur-3xl opacity-10 -top-20 -left-20 pointer-events-none' />
      <div className='absolute w-48 h-48 bg-purple-500 rounded-full blur-3xl opacity-10 -bottom-10 -right-10 pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className='w-full max-w-sm sm:max-w-md bg-[#1E1B2E] rounded-2xl p-6 sm:p-8 shadow-2xl border border-purple-900 relative z-10'
      >
        <button
          onClick={() => navigate('/login')}
          className='flex items-center gap-2 text-gray-400 hover:text-white transition text-sm mb-6'
        >
          <ArrowLeft className='w-4 h-4' />
          Back to Login
        </button>

        <div className='text-center mb-7'>
          <div className='w-14 h-14 bg-purple-600/20 rounded-2xl flex items-center justify-center mx-auto mb-4'>
            <Lock className='w-7 h-7 text-purple-400' />
          </div>
          <h1 className='text-2xl sm:text-3xl font-bold text-white'>
            Reset Password
          </h1>
          <p className='text-gray-400 text-sm mt-2'>
            Create a strong new password for your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          {/* New Password */}
          <div>
            <label className='text-gray-300 text-xs sm:text-sm mb-1.5 block'>
              New Password
            </label>
            <div className='relative'>
              <input
                type={showNew ? 'text' : 'password'}
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                placeholder='Min 6 characters'
                className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 pr-11 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
                required
              />
              <button
                type='button'
                onClick={() => setShowNew(!showNew)}
                className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition p-1'
              >
                {showNew ? <EyeOff className='w-4 h-4' /> : <Eye className='w-4 h-4' />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className='text-gray-300 text-xs sm:text-sm mb-1.5 block'>
              Confirm Password
            </label>
            <div className='relative'>
              <input
                type={showConfirm ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder='Re-enter your password'
                className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 pr-11 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
                required
              />
              <button
                type='button'
                onClick={() => setShowConfirm(!showConfirm)}
                className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition p-1'
              >
                {showConfirm ? <EyeOff className='w-4 h-4' /> : <Eye className='w-4 h-4' />}
              </button>
            </div>
            {/* Match indicator */}
            {form.confirmPassword && (
              <p className={`text-xs mt-1 ${
                form.newPassword === form.confirmPassword
                  ? 'text-green-400'
                  : 'text-red-400'
              }`}>
                {form.newPassword === form.confirmPassword
                  ? '✓ Passwords match'
                  : '✗ Passwords do not match'
                }
              </p>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type='submit'
            disabled={loading}
            className='w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 text-sm sm:text-base mt-2'
          >
            {loading ? 'Resetting...' : 'Reset Password 💜'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  )
}

export default ResetPasswordPage