import express from 'express'
import {
  getNotifications,
  markAllRead,
  markOneRead,
} from '../controllers/notification.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()
router.use(protect)

router.get('/', getNotifications)
router.put('/read', markAllRead)
router.put('/:id/read', markOneRead)

export default router