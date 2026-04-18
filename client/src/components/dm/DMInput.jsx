import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, SmilePlus, X } from 'lucide-react'
import EmojiPicker from 'emoji-picker-react'
import { sendDM } from '../../api/dm.api.js'
import { useSocket } from '../../context/SocketContext.jsx'
import useAuthStore from '../../store/authStore.js'
import toast from 'react-hot-toast'

const DMInput = ({ otherUser, conversationId }) => {
  const socket = useSocket()
  const { user } = useAuthStore()
  const [text, setText] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [sending, setSending] = useState(false)
  const typingTimeoutRef = useRef(null)
  const inputRef = useRef(null)

  const handleChange = (e) => {
    setText(e.target.value)

    if (socket && conversationId) {
      socket.emit('dm_typing_start', { conversationId, username: user?.username })
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('dm_typing_stop', { conversationId })
      }, 2000)
    }
  }

  const handleEmojiClick = (emojiData) => {
    setText((prev) => prev + emojiData.emoji)
    setShowEmoji(false)
    inputRef.current?.focus()
  }

  const handleSend = async () => {
    if (!text.trim() || sending) return
    setSending(true)
    try {
      await sendDM(otherUser._id, { text: text.trim() })
      setText('')
      if (socket) socket.emit('dm_typing_stop', { conversationId })
    } catch (err) {
      toast.error('Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
    if (e.key === 'Escape') setShowEmoji(false)
  }

  return (
    <div className='px-3 sm:px-4 py-3 sm:py-4 bg-[#0F0F1A] flex-shrink-0'>

      {/* Emoji Picker */}
      <AnimatePresence>
        {showEmoji && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className='mb-2'
          >
            <EmojiPicker
              onEmojiClick={handleEmojiClick}
              theme='dark'
              width='100%'
              height={280}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className='flex items-end gap-2 bg-[#1E1B2E] rounded-2xl px-3 py-2 border border-purple-900/40 focus-within:border-purple-500/50 transition'>
        <button
          onClick={() => setShowEmoji(!showEmoji)}
          className={`p-1.5 rounded-lg transition flex-shrink-0 mb-0.5 ${
            showEmoji
              ? 'text-purple-400 bg-purple-400/20'
              : 'text-gray-400 hover:text-purple-400 hover:bg-purple-400/10'
          }`}
        >
          {showEmoji ? <X className='w-5 h-5' /> : <SmilePlus className='w-5 h-5' />}
        </button>

        <textarea
          ref={inputRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${otherUser?.username}`}
          rows={1}
          className='flex-1 bg-transparent text-white text-sm outline-none resize-none placeholder-gray-600 max-h-32 py-1.5 leading-relaxed'
          style={{ scrollbarWidth: 'thin' }}
        />

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSend}
          disabled={!text.trim() || sending}
          className={`p-2 rounded-xl transition flex-shrink-0 mb-0.5 ${
            text.trim()
              ? 'bg-purple-600 hover:bg-purple-700 text-white'
              : 'bg-purple-600/20 text-gray-600 cursor-not-allowed'
          }`}
        >
          <Send className='w-4 h-4' />
        </motion.button>
      </div>

      <p className='text-gray-700 text-[10px] text-center mt-1.5 hidden sm:block'>
        Press Enter to send • Shift+Enter for new line
      </p>
    </div>
  )
}

export default DMInput