import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { loginUser } from '../api/auth.api.js'
import useAuthStore from '../store/authStore.js'
import { GOOGLE_AUTH_URL } from '../utils/constants.js'

const LoginPage = () => {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await loginUser(form)
      setAuth(res.data, res.data.token)
      toast.success('Welcome back! 💜')
      navigate('/welcome')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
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
            Where your community comes alive ✨
          </p>
        </div>

        {/* Google */}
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
          <span className='text-gray-500 text-xs'>or login with email</span>
          <div className='flex-1 h-px bg-purple-900' />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='space-y-4'>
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
            <div className='flex items-center justify-between mb-1'>
              <label className='text-gray-300 text-xs sm:text-sm'>Password</label>
              <Link
                to='/forgot-password'
                className='text-purple-400 hover:text-purple-300 text-xs transition'
              >
                Forgot password?
              </Link>
            </div>
            <div className='relative'>
              <input
                type={showPassword ? 'text' : 'password'}
                name='password'
                value={form.password}
                onChange={handleChange}
                placeholder='Enter your password'
                className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 pr-11 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
                required
              />
              <button
                type='button'
                onClick={() => setShowPassword(!showPassword)}
                className='absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition p-1'
              >
                {showPassword
                  ? <EyeOff className='w-4 h-4' />
                  : <Eye className='w-4 h-4' />
                }
              </button>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type='submit'
            disabled={loading}
            className='w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 text-sm sm:text-base mt-2'
          >
            {loading ? 'Logging in...' : 'Login 💜'}
          </motion.button>
        </form>

        <p className='text-center text-gray-400 mt-5 text-xs sm:text-sm'>
          Don't have an account?{' '}
          <Link to='/register' className='text-purple-400 hover:underline'>
            Register
          </Link>
        </p>
      </motion.div>
    </div>
  )
}

export default LoginPage