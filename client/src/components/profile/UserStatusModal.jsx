import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Check } from 'lucide-react'
import { updateStatus } from '../../api/user.api.js'
import useAuthStore from '../../store/authStore.js'
import toast from 'react-hot-toast'

const PRESET_STATUSES = [
  '🟢 Online',
  '🎯 Focused',
  '☕ On a break',
  '🎮 Gaming',
  '📚 Studying',
  '🎵 Listening to music',
  '💤 Do not disturb',
  '🏠 Working from home',
]

const UserStatusModal = ({ onClose }) => {
  const { user, setAuth } = useAuthStore()
  const token = localStorage.getItem('nexora_token')
  const [status, setStatus] = useState(user?.status || '')
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    if (!status.trim()) return toast.error('Status cannot be empty')
    setLoading(true)
    try {
      const res = await updateStatus(status.trim())
      setAuth(res.data, token)
      toast.success('Status updated! 💜')
      onClose()
    } catch (err) {
      toast.error('Failed to update status')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0'>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className='w-full max-w-sm bg-[#1E1B2E] rounded-2xl shadow-2xl border border-purple-900/50 overflow-hidden'
      >
        {/* Header */}
        <div className='flex items-center justify-between px-5 py-4 border-b border-purple-900/40'>
          <h2 className='text-white font-bold text-base'>Set Status</h2>
          <button onClick={onClose}
            className='p-1.5 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'>
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='p-5 space-y-4'>
          {/* Custom Input */}
          <div>
            <label className='text-gray-300 text-xs font-medium mb-1.5 block'>
              Custom Status
            </label>
            <input
              type='text'
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              placeholder='What are you up to?'
              maxLength={50}
              className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
            />
            <p className='text-gray-600 text-xs text-right mt-1'>{status.length}/50</p>
          </div>

          {/* Presets */}
          <div>
            <p className='text-gray-400 text-xs font-medium mb-2'>Quick Select</p>
            <div className='grid grid-cols-2 gap-2'>
              {PRESET_STATUSES.map((preset) => (
                <button
                  key={preset}
                  onClick={() => setStatus(preset)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition text-left ${
                    status === preset
                      ? 'bg-purple-600/30 text-white border border-purple-500/50'
                      : 'bg-[#2D2B3D] text-gray-300 hover:bg-purple-600/20 hover:text-white'
                  }`}
                >
                  <span className='truncate'>{preset}</span>
                  {status === preset && <Check className='w-3 h-3 flex-shrink-0 ml-auto text-purple-400' />}
                </button>
              ))}
            </div>
          </div>

          {/* Save */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={loading || !status.trim()}
            className='w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50'
          >
            {loading ? 'Saving...' : 'Save Status 💜'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  )
}

export default UserStatusModal