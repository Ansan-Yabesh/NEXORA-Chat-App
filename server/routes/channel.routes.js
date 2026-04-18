import express from 'express'
import {
  createChannel,
  getChannels,
  deleteChannel,
} from '../controllers/channel.controller.js'
import { protect } from '../middleware/auth.middleware.js'

const router = express.Router()

router.use(protect)

router.post('/', createChannel)
router.get('/:communityId', getChannels)
router.delete('/:id', deleteChannel)

export default router