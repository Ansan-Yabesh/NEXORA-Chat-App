import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { registerUser } from '../api/auth.api.js'
import { GOOGLE_AUTH_URL } from '../utils/constants.js'

const RegisterPage = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await registerUser(form)
      toast.success('OTP sent to your email! 💜')
      navigate('/verify-otp', { state: { email: form.email } })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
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
        {/* Logo */}
        <div className='text-center mb-6 sm:mb-8'>
          <h1
            className='text-3xl sm:text-4xl font-bold tracking-wider'
            style={{
              color: '#A78BFA',
              textShadow: '0 0 20px rgba(167,139,250,0.6), 0 0 40px rgba(167,139,250,0.3)',
            }}
          >
            Nexora
          </h1>
          <p className='text-gray-400 mt-2 text-xs sm:text-sm'>
            Join the community today ✨
          </p>
        </div>

        {/* Google OAuth */}
        <a
          href={GOOGLE_AUTH_URL}
          className='flex items-center justify-center gap-3 w-full bg-[#2D2B3D] hover:bg-[#353346] text-white font-medium py-3 rounded-xl transition border border-purple-900 mb-5 text-sm sm:text-base'
        >
          <img
            src='https://www.svgrepo.com/show/475656/google-color.svg'
            alt='Google'
            className='w-5 h-5'
          />
          Continue with Google
        </a>

        {/* Divider */}
        <div className='flex items-center gap-3 mb-5'>
          <div className='flex-1 h-px bg-purple-900' />
          <span className='text-gray-500 text-xs'>or register with email</span>
          <div className='flex-1 h-px bg-purple-900' />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label className='text-gray-300 text-xs sm:text-sm mb-1 block'>
              Username
            </label>
            <input
              type='text'
              name='username'
              value={form.username}
              onChange={handleChange}
              placeholder='Choose a username'
              className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
              required
            />
          </div>

          <div>
            <label className='text-gray-300 text-xs sm:text-sm mb-1 block'>
              Email
            </label>
            <input
              type='email'
              name='email'
              value={form.email}
              onChange={handleChange}
              placeholder='Enter your email'
              className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
              required
            />
          </div>

          <div>
            <label className='text-gray-300 text-xs sm:text-sm mb-1 block'>
              Password
            </label>
            <input
              type='password'
              name='password'
              value={form.password}
              onChange={handleChange}
              placeholder='Create a password'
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
            {loading ? 'Sending OTP...' : 'Create Account 💜'}
          </motion.button>
        </form>

        <p className='text-center text-gray-400 mt-5 text-xs sm:text-sm'>
          Already have an account?{' '}
          <Link to='/login' className='text-purple-400 hover:underline'>
            Login
          </Link>
        </p>
      </motion.div>
    </div>
  )
}

export default RegisterPage