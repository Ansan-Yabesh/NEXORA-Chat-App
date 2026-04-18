import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Upload } from 'lucide-react'
import { createCommunity } from '../../api/community.api.js'
import useCommunityStore from '../../store/communityStore.js'
import toast from 'react-hot-toast'

const CreateCommunityModal = ({ onClose }) => {
  const { addCommunity } = useCommunityStore()
  const [form, setForm] = useState({
    name: '',
    description: '',
    isPrivate: false,
  })
  const [avatar, setAvatar] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setAvatar(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return toast.error('Community name is required')

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('name', form.name.trim())
      formData.append('description', form.description)
      formData.append('isPrivate', form.isPrivate)
      if (avatar) formData.append('avatar', avatar)

      const res = await createCommunity(formData)
      addCommunity(res.data)
      toast.success(`${res.data.name} created! 💜`)
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create community')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-4'>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className='w-full max-w-md bg-[#1E1B2E] rounded-2xl shadow-2xl border border-purple-900/50 overflow-hidden'
      >
        {/* Header */}
        <div className='flex items-center justify-between px-6 py-4 border-b border-purple-900/40'>
          <h2 className='text-white font-bold text-lg'>Create Community</h2>
          <button
            onClick={onClose}
            className='p-2 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <form onSubmit={handleSubmit} className='p-6 space-y-5'>

          {/* Avatar Upload */}
          <div className='flex items-center gap-4'>
            <div
              onClick={() => document.getElementById('avatarInput').click()}
              className='w-16 h-16 rounded-2xl bg-purple-700/30 border-2 border-dashed border-purple-600 flex items-center justify-center cursor-pointer hover:bg-purple-600/20 transition overflow-hidden flex-shrink-0'
            >
              {avatarPreview ? (
                <img src={avatarPreview} alt='' className='w-full h-full object-cover' />
              ) : (
                <Upload className='w-6 h-6 text-purple-400' />
              )}
            </div>
            <input
              id='avatarInput'
              type='file'
              accept='image/*'
              onChange={handleAvatarChange}
              className='hidden'
            />
            <div>
              <p className='text-white text-sm font-medium'>Community Avatar</p>
              <p className='text-gray-500 text-xs mt-0.5'>
                Click to upload (optional)
              </p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className='text-gray-300 text-sm mb-1.5 block'>
              Community Name *
            </label>
            <input
              type='text'
              name='name'
              value={form.name}
              onChange={handleChange}
              placeholder='e.g. React Developers'
              maxLength={50}
              className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className='text-gray-300 text-sm mb-1.5 block'>
              Description
            </label>
            <textarea
              name='description'
              value={form.description}
              onChange={handleChange}
              placeholder='What is this community about?'
              maxLength={200}
              rows={3}
              className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500 resize-none'
            />
            <p className='text-gray-600 text-xs text-right mt-1'>
              {form.description.length}/200
            </p>
          </div>

          {/* Private Toggle */}
          <div className='flex items-center justify-between bg-[#2D2B3D] rounded-xl px-4 py-3'>
            <div>
              <p className='text-white text-sm font-medium'>Private Community</p>
              <p className='text-gray-500 text-xs mt-0.5'>
                Only members with invite link can join
              </p>
            </div>
            <button
              type='button'
              onClick={() => setForm({ ...form, isPrivate: !form.isPrivate })}
              className={`w-11 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                form.isPrivate ? 'bg-purple-600' : 'bg-gray-600'
              }`}
            >
              <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${
                form.isPrivate ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type='submit'
            disabled={loading}
            className='w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50'
          >
            {loading ? 'Creating...' : 'Create Community 💜'}
          </motion.button>
        </form>
      </motion.div>
    </div>
  )
}

export default CreateCommunityModal