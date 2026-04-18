import express from 'express'
import {
  getStats,
  getAllUsers,
  getUserDetails,
  blockUser,
  unblockUser,
  deleteUser,
  getAllMessages,
  adminDeleteMessage,
  getAllCommunities,
  adminDeleteCommunity,
  adminSendDM,
} from '../controllers/admin.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { adminOnly } from '../middleware/admin.middleware.js'

const router = express.Router()

router.use(protect)
router.use(adminOnly)

router.get('/stats', getStats)

router.get('/users', getAllUsers)
router.get('/users/:id', getUserDetails)
router.put('/users/:id/block', blockUser)
router.put('/users/:id/unblock', unblockUser)
router.delete('/users/:id', deleteUser)

router.get('/messages', getAllMessages)
router.delete('/messages/:id', adminDeleteMessage)

router.get('/communities', getAllCommunities)
router.delete('/communities/:id', adminDeleteCommunity)

router.post('/dm/:userId', adminSendDM)

export default router