import mongoose from 'mongoose'

const inviteLinkSchema = new mongoose.Schema({
  community: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community',
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  token: {
    type: String,
    required: true,
    unique: true,
  },
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true })

const InviteLink = mongoose.model('InviteLink', inviteLinkSchema)
export default InviteLink