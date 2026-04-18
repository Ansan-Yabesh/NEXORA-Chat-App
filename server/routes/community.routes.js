import express from 'express'
import {
  createCommunity,
  getCommunities,
  getMyCommunities,
  getCommunityById,
  updateCommunity,
  deleteCommunity,
  joinCommunity,
  leaveCommunity,
} from '../controllers/community.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { communityUploadMiddleware } from '../config/cloudinary.js'

const router = express.Router()
router.use(protect)

router.post('/', communityUploadMiddleware, createCommunity)
router.get('/', getCommunities)
router.get('/my', getMyCommunities)
router.get('/:id', getCommunityById)
router.put('/:id', communityUploadMiddleware, updateCommunity)
router.delete('/:id', deleteCommunity)
router.post('/:id/join', joinCommunity)
router.post('/:id/leave', leaveCommunity)

export default router