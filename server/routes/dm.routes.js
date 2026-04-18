import express from 'express'
import {
  getConversations,
  getDMMessages,
  sendDM,
  deleteDM,
  markDMAsRead,
} from '../controllers/dm.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()
router.use(protect)

router.get('/conversations', getConversations)
router.get('/:userId', getDMMessages)
router.post('/:userId', sendDM)
router.delete('/:messageId', deleteDM)
router.put('/:userId/read', markDMAsRead)   // ← New route

export default router