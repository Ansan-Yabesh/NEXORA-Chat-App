import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Camera, Save } from 'lucide-react'
import { updateProfile } from '../api/user.api.js'
import useAuthStore from '../store/authStore.js'
import ImageCropModal from '../components/common/ImageCropModal.jsx'
import NexoraLogo from '../components/common/NexoraLogo.jsx'
import toast from 'react-hot-toast'

const ProfilePage = () => {
  const navigate = useNavigate()
  const { user, setAuth } = useAuthStore()
  const token = localStorage.getItem('nexora_token')

  const [form, setForm] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
  })

  const [profileFile, setProfileFile] = useState(null)
  const [profilePreview, setProfilePreview] = useState(user?.profilePicture || '')
  const [profileRawSrc, setProfileRawSrc] = useState(null)
  const [showProfileCrop, setShowProfileCrop] = useState(false)

  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState(user?.coverPhoto || '')
  const [coverRawSrc, setCoverRawSrc] = useState(null)
  const [showCoverCrop, setShowCoverCrop] = useState(false)

  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleProfileSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { setProfileRawSrc(reader.result); setShowProfileCrop(true) }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleCoverSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { setCoverRawSrc(reader.result); setShowCoverCrop(true) }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleSave = async () => {
    if (!form.username.trim()) return toast.error('Username cannot be empty')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('username', form.username.trim())
      formData.append('bio', form.bio || '')
      if (profileFile) formData.append('profilePicture', profileFile, 'profile.jpg')
      if (coverFile) formData.append('coverPhoto', coverFile, 'cover.jpg')

      const res = await updateProfile(formData)
      setAuth(res.data, token)
      toast.success('Profile updated! 💜')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className='min-h-screen bg-[#0F0F1A]'>

        {/* Topbar */}
        <div className='flex items-center justify-between px-4 sm:px-6 py-4 bg-[#1E1B2E] border-b border-purple-900/40 sticky top-0 z-10'>
          <button
            onClick={() => navigate('/')}
            className='flex items-center gap-2 text-gray-400 hover:text-white transition'
          >
            <ArrowLeft className='w-5 h-5' />
            <span className='text-sm font-medium hidden sm:inline'>Back</span>
          </button>
          <NexoraLogo size='sm' animate={false} />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            disabled={loading}
            className='flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition disabled:opacity-50'
          >
            {loading ? (
              <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
            ) : (
              <><Save className='w-4 h-4' /><span>Save</span></>
            )}
          </motion.button>
        </div>

        <div className='max-w-xl mx-auto px-4 sm:px-6 pb-12'>

          {/* ── Cover Photo Section ── */}
          <div className='mt-6 rounded-2xl overflow-hidden'>
            <div className='relative w-full h-36 sm:h-48 bg-gradient-to-r from-purple-900 to-purple-600'>
              {coverPreview && (
                <img src={coverPreview} alt='cover' className='w-full h-full object-cover' />
              )}
              {/* Cover change overlay */}
              <button
                onClick={() => document.getElementById('coverInput').click()}
                className='absolute inset-0 bg-black/30 flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition gap-1'
              >
                <Camera className='w-6 h-6 text-white' />
                <span className='text-white text-xs font-medium'>Change Cover</span>
              </button>
              <input id='coverInput' type='file' accept='image/*' onChange={handleCoverSelect} className='hidden' />
            </div>
          </div>

          {/* ── Profile Picture Section ── */}
          {/* Fixed spacing — proper gap below cover, not overlapping */}
          <div className='mt-4 flex items-center gap-4 px-1'>
            <div className='relative flex-shrink-0'>
              <div
                className='w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-purple-700 overflow-hidden border-4 border-[#0F0F1A]'
                style={
                  user?.isOnline
                    ? { boxShadow: '0 0 0 2px #7C3AED, 0 0 16px rgba(124,58,237,0.8)' }
                    : {}
                }
              >
                {profilePreview ? (
                  <img src={profilePreview} alt='profile' className='w-full h-full object-cover' />
                ) : (
                  <span className='w-full h-full flex items-center justify-center text-white text-2xl font-bold'>
                    {user?.username?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
              <button
                onClick={() => document.getElementById('profileInput').click()}
                className='absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition'
              >
                <Camera className='w-5 h-5 text-white' />
              </button>
              <input id='profileInput' type='file' accept='image/*' onChange={handleProfileSelect} className='hidden' />
            </div>

            <div className='flex-1 min-w-0'>
              <h2 className='text-white font-bold text-lg truncate'>{user?.username}</h2>
              <p className='text-gray-400 text-sm truncate'>{user?.email}</p>
              <span className='inline-block mt-1 text-xs px-2.5 py-0.5 bg-purple-600/20 text-purple-400 rounded-lg capitalize'>
                {user?.role}
              </span>
            </div>
          </div>

          {/* ── Form Fields ── */}
          <div className='space-y-5 mt-8'>
            <div>
              <label className='text-gray-300 text-sm font-medium mb-1.5 block'>Username</label>
              <input
                type='text'
                name='username'
                value={form.username}
                onChange={handleChange}
                maxLength={20}
                placeholder='Your username'
                className='w-full bg-[#1E1B2E] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
              />
            </div>

            <div>
              <label className='text-gray-300 text-sm font-medium mb-1.5 block'>Bio</label>
              <textarea
                name='bio'
                value={form.bio}
                onChange={handleChange}
                placeholder='Tell people about yourself...'
                maxLength={150}
                rows={3}
                className='w-full bg-[#1E1B2E] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500 resize-none'
              />
              <p className='text-gray-600 text-xs text-right mt-1'>{form.bio.length}/150</p>
            </div>

            {/* <div>
              <label className='text-gray-300 text-sm font-medium mb-1.5 block'>Current Status</label>
              <div className='w-full bg-[#1E1B2E] text-gray-400 text-sm rounded-xl px-4 py-3'>
                {user?.status || '🟢 Online'}
              </div>
              <p className='text-gray-600 text-xs mt-1'>
                Change status from the sidebar footer
              </p>
            </div> */}
            <div className='bg-[#1E1B2E] p-4 rounded-xl border border-purple-900/20 flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                {/* Milestone Icon */}
                <div className='w-10 h-10 rounded-full bg-purple-600/10 flex items-center justify-center border border-purple-600/20'>
                  <span className='text-lg'>💖</span>
                </div>
                
                <div>
                  <p className='text-gray-300 text-sm font-semibold'>Community Member</p>
                  <p className='text-gray-500 text-[10px]'>Account status: Active</p>
                </div>
              </div>

              <div className='text-right'>
                <p className='text-gray-500 text-[10px] uppercase font-bold tracking-widest'>Nexorian Since</p>
                <p className='text-purple-400 text-xs font-medium mt-0.5'>
                  {user?.createdAt 
                    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) 
                    : 'Apr 2026'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Crop Modals */}
      <AnimatePresence>
        {showProfileCrop && profileRawSrc && (
          <ImageCropModal
            imageSrc={profileRawSrc}
            aspect={1}
            title='Crop Profile Picture'
            onCropComplete={({ file, preview }) => {
              setProfileFile(file)
              setProfilePreview(preview)
            }}
            onClose={() => setShowProfileCrop(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCoverCrop && coverRawSrc && (
          <ImageCropModal
            imageSrc={coverRawSrc}
            aspect={16 / 9}
            title='Crop Cover Photo'
            onCropComplete={({ file, preview }) => {
              setCoverFile(file)
              setCoverPreview(preview)
            }}
            onClose={() => setShowCoverCrop(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export default ProfilePage