import express from 'express'
import {
  generateInvite,
  getCommunityInvite,
  previewInvite,
  joinViaInvite,
} from '../controllers/invite.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

// Public — no auth needed for preview
router.get('/preview/:token', previewInvite)

// Protected routes
router.get('/community/:communityId', protect, getCommunityInvite)
router.post('/generate/:communityId', protect, generateInvite)
router.post('/join/:token', protect, joinViaInvite)

export default router