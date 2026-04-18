import express from 'express'
import {
  getMessages,
  getPinnedMessage,
  sendMessage,
  deleteMessage,
  pinMessage,
  unpinMessage,
} from '../controllers/message.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()
router.use(protect)

router.get('/:channelId', getMessages)
router.get('/:channelId/pinned', getPinnedMessage)
router.post('/:channelId', sendMessage)
router.delete('/:id', deleteMessage)
router.put('/:id/pin', pinMessage)
router.put('/:id/unpin', unpinMessage)

export default router