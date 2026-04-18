import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, Copy, RefreshCw, Check, Lock,
  Globe, Camera, Save, Link, Shield
} from 'lucide-react'
import { getCommunityInvite, generateInvite } from '../../api/invite.api.js'
import { updateCommunity } from '../../api/community.api.js'
import useAuthStore from '../../store/authStore.js'
import useCommunityStore from '../../store/communityStore.js'
import ImageCropModal from '../common/ImageCropModal.jsx'
import toast from 'react-hot-toast'

const CommunitySettingsModal = ({ community, onClose, onUpdated }) => {
  const { user } = useAuthStore()
  const { setActiveCommunity } = useCommunityStore()

  // Permission check
  const isOwner = community?.owner?._id === user?._id ||
    community?.owner === user?._id
  const isAdmin = user?.role === 'admin'
  const canManage = isOwner || isAdmin

  // Invite link state
  const [inviteUrl, setInviteUrl] = useState('')
  const [inviteExpiry, setInviteExpiry] = useState(null)
  const [loadingInvite, setLoadingInvite] = useState(false)
  const [copied, setCopied] = useState(false)
  const [regenerating, setRegenerating] = useState(false)

  // Edit community state
  const [form, setForm] = useState({
    name: community?.name || '',
    description: community?.description || '',
    isPrivate: community?.isPrivate || false,
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(community?.avatar || '')
  const [avatarRawSrc, setAvatarRawSrc] = useState(null)
  const [showAvatarCrop, setShowAvatarCrop] = useState(false)
  const [saving, setSaving] = useState(false)

  const [activeTab, setActiveTab] = useState('invite')

  useEffect(() => {
    if (canManage && community?.isPrivate) {
      fetchInviteLink()
    }
  }, [community?._id])

  const fetchInviteLink = async () => {
    setLoadingInvite(true)
    try {
      const res = await getCommunityInvite(community._id)
      setInviteUrl(res.data.inviteUrl)
      setInviteExpiry(res.data.expiresAt)
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingInvite(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      toast.success('Invite link copied! 💜')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Failed to copy')
    }
  }

  const handleRegenerate = async () => {
    setRegenerating(true)
    try {
      const res = await generateInvite(community._id)
      setInviteUrl(res.data.inviteUrl)
      setInviteExpiry(res.data.expiresAt)
      toast.success('New invite link generated! 💜')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to regenerate')
    } finally {
      setRegenerating(false)
    }
  }

  const handleAvatarSelect = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setAvatarRawSrc(reader.result)
      setShowAvatarCrop(true)
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const handleAvatarCropDone = ({ file, preview }) => {
    setAvatarFile(file)
    setAvatarPreview(preview)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('name', form.name.trim())
      formData.append('description', form.description)
      formData.append('isPrivate', form.isPrivate)
      if (avatarFile) formData.append('avatar', avatarFile, 'avatar.jpg')

      const res = await updateCommunity(community._id, formData)
      setActiveCommunity(res.data)
      onUpdated?.(res.data)
      toast.success('Community updated! 💜')
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update')
    } finally {
      setSaving(false)
    }
  }

  const formatExpiry = (date) => {
    if (!date) return ''
    return new Date(date).toLocaleDateString([], {
      month: 'short', day: 'numeric', year: 'numeric'
    })
  }

  return (
    <>
      <div className='fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center px-4 pb-4 sm:pb-0'>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          className='w-full max-w-md bg-[#1E1B2E] rounded-2xl border border-purple-900/50 shadow-2xl overflow-hidden'
        >
          {/* Header */}
          <div className='flex items-center justify-between px-5 py-4 border-b border-purple-900/40'>
            <div className='flex items-center gap-2'>
              <Shield className='w-5 h-5 text-purple-400' />
              <h2 className='text-white font-bold text-base'>
                Community Settings
              </h2>
            </div>
            <button
              onClick={onClose}
              className='p-1.5 text-gray-400 hover:text-white hover:bg-purple-600/20 rounded-lg transition'
            >
              <X className='w-5 h-5' />
            </button>
          </div>

          {/* Tabs — only show if canManage */}
          {canManage && (
            <div className='flex border-b border-purple-900/40'>
              {community?.isPrivate && (
                <button
                  onClick={() => setActiveTab('invite')}
                  className={`flex-1 py-3 text-sm font-medium transition ${
                    activeTab === 'invite'
                      ? 'text-purple-400 border-b-2 border-purple-400'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Invite Link
                </button>
              )}
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 py-3 text-sm font-medium transition ${
                  activeTab === 'settings'
                    ? 'text-purple-400 border-b-2 border-purple-400'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Edit Community
              </button>
            </div>
          )}

          <div className='p-5 max-h-[70vh] overflow-y-auto'>

            {/* ── Invite Link Tab ── */}
            {activeTab === 'invite' && canManage && community?.isPrivate && (
              <div className='space-y-4'>
                <div className='flex items-center gap-2 p-3 bg-purple-600/10 rounded-xl border border-purple-600/20'>
                  <Lock className='w-4 h-4 text-purple-400 flex-shrink-0' />
                  <p className='text-purple-300 text-xs'>
                    This is a private community. Share the invite link with people you want to join.
                  </p>
                </div>

                {loadingInvite ? (
                  <div className='flex justify-center py-6'>
                    <div className='w-6 h-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin' />
                  </div>
                ) : (
                  <>
                    {/* Invite URL Box */}
                    <div>
                      <label className='text-gray-300 text-xs font-medium mb-2 flex items-center gap-1.5'>
                        <Link className='w-3.5 h-3.5' />
                        Invite Link
                      </label>
                      <div className='flex gap-2'>
                        <div className='flex-1 bg-[#2D2B3D] rounded-xl px-3 py-2.5 overflow-hidden'>
                          <p className='text-purple-300 text-xs truncate'>
                            {inviteUrl || 'No active link'}
                          </p>
                        </div>
                        <button
                          onClick={handleCopy}
                          disabled={!inviteUrl}
                          className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition flex-shrink-0 ${
                            copied
                              ? 'bg-green-600 text-white'
                              : 'bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50'
                          }`}
                        >
                          {copied
                            ? <><Check className='w-3.5 h-3.5' /> Copied</>
                            : <><Copy className='w-3.5 h-3.5' /> Copy</>
                          }
                        </button>
                      </div>
                    </div>

                    {/* Expiry */}
                    {inviteExpiry && (
                      <p className='text-gray-500 text-xs'>
                        ⏰ Expires on {formatExpiry(inviteExpiry)}
                      </p>
                    )}

                    {/* Regenerate */}
                    <button
                      onClick={handleRegenerate}
                      disabled={regenerating}
                      className='w-full flex items-center justify-center gap-2 bg-[#2D2B3D] hover:bg-[#353346] text-gray-300 font-medium py-2.5 rounded-xl transition text-sm disabled:opacity-50'
                    >
                      <RefreshCw className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
                      {regenerating ? 'Regenerating...' : 'Regenerate Link'}
                    </button>

                    <p className='text-gray-600 text-xs text-center'>
                      Regenerating will invalidate the previous link
                    </p>
                  </>
                )}
              </div>
            )}

            {/* ── Settings Tab ── */}
            {activeTab === 'settings' && canManage && (
              <div className='space-y-4'>

                {/* Avatar */}
                <div className='flex items-center gap-4'>
                  <div
                    onClick={() => document.getElementById('communityAvatarInput').click()}
                    className='relative w-16 h-16 rounded-2xl overflow-hidden bg-purple-700 flex-shrink-0 cursor-pointer group'
                  >
                    {avatarPreview ? (
                      <img src={avatarPreview} alt='' className='w-full h-full object-cover' />
                    ) : (
                      <span className='w-full h-full flex items-center justify-center text-white text-xl font-bold'>
                        {form.name?.[0]?.toUpperCase()}
                      </span>
                    )}
                    <div className='absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition'>
                      <Camera className='w-5 h-5 text-white' />
                    </div>
                  </div>
                  <input
                    id='communityAvatarInput'
                    type='file'
                    accept='image/*'
                    onChange={handleAvatarSelect}
                    className='hidden'
                  />
                  <div>
                    <p className='text-white text-sm font-medium'>
                      Community Avatar
                    </p>
                    <p className='text-gray-500 text-xs mt-0.5'>
                      Click to change avatar
                    </p>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className='text-gray-300 text-sm mb-1.5 block'>
                    Community Name
                  </label>
                  <input
                    type='text'
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    maxLength={50}
                    className='w-full bg-[#2D2B3D] text-white text-sm rounded-xl px-4 py-3 outline-none border border-transparent focus:border-purple-500 transition placeholder-gray-500'
                  />
                </div>

                {/* Description */}
                <div>
                  <label className='text-gray-300 text-sm mb-1.5 block'>
                    Description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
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
                  <div className='flex items-center gap-2'>
                    {form.isPrivate
                      ? <Lock className='w-4 h-4 text-purple-400' />
                      : <Globe className='w-4 h-4 text-green-400' />
                    }
                    <div>
                      <p className='text-white text-sm font-medium'>
                        {form.isPrivate ? 'Private' : 'Public'} Community
                      </p>
                      <p className='text-gray-500 text-xs mt-0.5'>
                        {form.isPrivate
                          ? 'Only members with invite link can join'
                          : 'Anyone can discover and join'
                        }
                      </p>
                    </div>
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

                {/* Save */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  disabled={saving}
                  className='w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2'
                >
                  {saving ? (
                    <div className='w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin' />
                  ) : (
                    <>
                      <Save className='w-4 h-4' />
                      Save Changes
                    </>
                  )}
                </motion.button>
              </div>
            )}

            {/* ── Non-owner view ── */}
            {!canManage && (
              <div className='flex flex-col items-center justify-center py-8 text-center'>
                <Lock className='w-10 h-10 text-gray-600 mb-3' />
                <p className='text-gray-400 text-sm font-medium'>
                  Only the community owner and admins can manage settings.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Crop Modal */}
      <AnimatePresence>
        {showAvatarCrop && avatarRawSrc && (
          <ImageCropModal
            imageSrc={avatarRawSrc}
            aspect={1}
            title='Crop Community Avatar'
            onCropComplete={handleAvatarCropDone}
            onClose={() => setShowAvatarCrop(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export default CommunitySettingsModal