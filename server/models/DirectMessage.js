import mongoose from 'mongoose'

const directMessageSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000,
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isRead: {
    type: Boolean,
    default: false,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  conversationId: {
    type: String,
    required: true,
  },
}, { timestamps: true })

// conversationId = sorted pair of user IDs joined by _
directMessageSchema.index({ conversationId: 1, createdAt: 1 })

const DirectMessage = mongoose.model('DirectMessage', directMessageSchema)
export default DirectMessage