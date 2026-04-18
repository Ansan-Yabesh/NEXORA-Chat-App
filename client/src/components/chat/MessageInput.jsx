import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, SmilePlus, X } from 'lucide-react'
import EmojiPicker from 'emoji-picker-react'
import { sendMessage } from '../../api/message.api.js'
import { useSocket } from '../../context/SocketContext.jsx'
import useAuthStore from '../../store/authStore.js'
import toast from 'react-hot-toast'

const MessageInput = ({ channel, community }) => {
  const socket = useSocket()
  const { user } = useAuthStore()
  const [text, setText] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [sending, setSending] = useState(false)
  const [memberSuggestions, setMemberSuggestions] = useState([])
  const typingTimeoutRef = useRef(null)
  const inputRef = useRef(null)

  const handleChange = (e) => {
    const value = e.target.value
    setText(value)

    // Mention suggestions
    const mentionMatch = value.match(/@(\w*)$/)
    if (mentionMatch && community?.members) {
      const query = mentionMatch[1].toLowerCase()
      const suggestions = (community.members || [])
        .filter((m) =>
          m.username.toLowerCase().startsWith(query) &&
          m._id !== user?._id
        )
        .slice(0, 5)
      setMemberSuggestions(suggestions)
    } else {
      setMemberSuggestions([])
    }

    // Typing indicator
    if (socket) {
      socket.emit('typing_start', { channelId: channel._id, username: user?.username })
      clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('typing_stop', { channelId: channel._id })
      }, 2000)
    }
  }

  const handleMentionSelect = (username) => {
    const newText = text.replace(/@\w*$/, `@${username} `)
    setText(newText)
    setMemberSuggestions([])
    inputRef.current?.focus()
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
      await sendMessage(channel._id, { text: text.trim() })
      setText('')
      setMemberSuggestions([])
      if (socket) socket.emit('typing_stop', { channelId: channel._id })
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
    if (e.key === 'Escape') {
      setShowEmoji(false)
      setMemberSuggestions([])
    }
  }

  return (
    <div className='px-3 sm:px-4 py-3 sm:py-4 bg-[#0F0F1A] flex-shrink-0'>

      {/* Mention Suggestions */}
      <AnimatePresence>
        {memberSuggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className='bg-[#1E1B2E] border border-purple-900/50 rounded-xl mb-2 overflow-hidden shadow-xl'
          >
            {memberSuggestions.map((member) => (
              <button
                key={member._id}
                onClick={() => handleMentionSelect(member.username)}
                className='w-full flex items-center gap-3 px-4 py-2.5 hover:bg-purple-600/20 transition text-left'
              >
                <div className='w-7 h-7 rounded-full bg-purple-700 overflow-hidden flex-shrink-0'>
                  {member.profilePicture ? (
                    <img src={member.profilePicture} alt='' className='w-full h-full object-cover' />
                  ) : (
                    <span className='w-full h-full flex items-center justify-center text-white text-xs font-bold'>
                      {member.username[0].toUpperCase()}
                    </span>
                  )}
                </div>
                <span className='text-white text-sm'>@{member.username}</span>
                <div className={`ml-auto w-2 h-2 rounded-full ${member.isOnline ? 'bg-green-400' : 'bg-gray-600'}`} />
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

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
              height={300}
              searchPlaceHolder='Search emoji...'
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Row */}
      <div className='flex items-end gap-2 bg-[#1E1B2E] rounded-2xl px-3 py-2 border border-purple-900/40 focus-within:border-purple-500/50 transition'>
        {/* Emoji Button */}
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

        {/* Text Input */}
        <textarea
          ref={inputRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${channel?.name}`}
          rows={1}
          className='flex-1 bg-transparent text-white text-sm outline-none resize-none placeholder-gray-600 max-h-32 py-1.5 leading-relaxed'
          style={{ scrollbarWidth: 'thin' }}
        />

        {/* Send Button */}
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
        Press Enter to send • Shift+Enter for new line • @ to mention
      </p>
    </div>
  )
}

export default MessageInput