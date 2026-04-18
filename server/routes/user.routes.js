import express from 'express'
import {
  getUserById,
  searchUsers,
  updateProfile,
  updateStatus,
  updateOnlineStatus,
} from '../controllers/user.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { uploadFieldsMiddleware } from '../config/cloudinary.js'

const router = express.Router()

router.use(protect)

router.get('/search', searchUsers)
router.get('/:id', getUserById)

// Use uploadFieldsMiddleware — reads files into memory buffer
router.put('/profile', uploadFieldsMiddleware, updateProfile)
router.put('/status', updateStatus)
router.put('/online', updateOnlineStatus)

export default router