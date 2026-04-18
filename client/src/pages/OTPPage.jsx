import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { verifyOTP, resendOTP } from '../api/auth.api.js'
import useAuthStore from '../store/authStore.js'

const OTPPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { setAuth } = useAuthStore()
  const email = location.state?.email

  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(60)
  const inputRefs = useRef([])

  // Redirect if no email
  useEffect(() => {
    if (!email) navigate('/register')
  }, [email])

  // Countdown timer
  useEffect(() => {
    if (resendTimer === 0) return
    const interval = setInterval(() => {
      setResendTimer((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [resendTimer])

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    if (value && index < 5) inputRefs.current[index + 1]?.focus()
  }

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').slice(0, 6).split('')
    if (pasted.every((c) => /\d/.test(c))) {
      const newOtp = [...pasted, ...Array(6).fill('')].slice(0, 6)
      setOtp(newOtp)
      inputRefs.current[5]?.focus()
    }
  }

  const handleVerify = async () => {
    const otpString = otp.join('')
    if (otpString.length !== 6)
      return toast.error('Please enter the complete OTP')

    setLoading(true)
    try {
      const res = await verifyOTP({ email, otp: otpString })
      setAuth(res.data, res.data.token)
      toast.success('Email verified! Welcome to Nexora 💜')
      navigate('/welcome')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    try {
      await resendOTP({ email })
      toast.success('OTP resent! Check your email 📧')
      setResendTimer(60)
      setOtp(['', '', '', '', '', ''])
      inputRefs.current[0]?.focus()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP')
    }
  }

  return (
    <div className='min-h-screen bg-[#0F0F1A] flex items-center justify-center px-4 py-8 relative overflow-hidden'>

      {/* BG Glow */}
      <div className='absolute w-64 h-64 sm:w-96 sm:h-96 bg-purple-700 rounded-full blur-3xl opacity-10 -top-20 -left-20 pointer-events-none' />
      <div className='absolute w-48 h-48 sm:w-72 sm:h-72 bg-purple-500 rounded-full blur-3xl opacity-10 -bottom-10 -right-10 pointer-events-none' />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className='w-full max-w-sm sm:max-w-md bg-[#1E1B2E] rounded-2xl p-6 sm:p-8 shadow-2xl border border-purple-900 relative z-10'
      >
        {/* Header */}
        <div className='text-center mb-6 sm:mb-8'>
          <div className='w-14 h-14 sm:w-16 sm:h-16 bg-purple-600/20 rounded-full flex items-center justify-center mx-auto mb-4'>
            <span className='text-2xl sm:text-3xl'>📧</span>
          </div>
          <h1 className='text-2xl sm:text-3xl font-bold text-white'>
            Verify Your Email
          </h1>
          <p className='text-gray-400 mt-2 text-xs sm:text-sm'>
            We sent a 6-digit OTP to
          </p>
          <p className='text-purple-400 font-semibold text-sm sm:text-base mt-1 break-all'>
            {email}
          </p>
        </div>

        {/* OTP Inputs */}
        <div
          className='flex justify-center gap-2 sm:gap-3 mb-6'
          onPaste={handlePaste}
        >
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputRefs.current[index] = el)}
              type='text'
              inputMode='numeric'
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className='w-10 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-bold bg-[#2D2B3D] text-white rounded-xl border-2 border-transparent focus:border-purple-500 outline-none transition caret-purple-400'
            />
          ))}
        </div>

        {/* Verify Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleVerify}
          disabled={loading}
          className='w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition duration-300 disabled:opacity-50 text-sm sm:text-base'
        >
          {loading ? 'Verifying...' : 'Verify Email 💜'}
        </motion.button>

        {/* Resend */}
        <div className='text-center mt-5'>
          {resendTimer > 0 ? (
            <p className='text-gray-500 text-xs sm:text-sm'>
              Resend OTP in{' '}
              <span className='text-purple-400 font-semibold'>
                {resendTimer}s
              </span>
            </p>
          ) : (
            <button
              onClick={handleResend}
              className='text-purple-400 hover:underline text-xs sm:text-sm font-medium'
            >
              Resend OTP
            </button>
          )}
        </div>

        <p className='text-center text-gray-500 text-xs mt-4'>
          Wrong email?{' '}
          <span
            onClick={() => navigate('/register')}
            className='text-purple-400 hover:underline cursor-pointer'
          >
            Go back
          </span>
        </p>
      </motion.div>
    </div>
  )
}

export default OTPPage