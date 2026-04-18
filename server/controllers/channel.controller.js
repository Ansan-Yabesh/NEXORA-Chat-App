import expressAsyncHandler from 'express-async-handler'
import Channel from '../models/Channel.js'
import Community from '../models/Community.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'

// @desc    Create channel
// @route   POST /api/channels
export const createChannel = expressAsyncHandler(async (req, res) => {
  const { name, description, communityId } = req.body

  if (!name || !communityId)
    return errorResponse(res, 400, 'Name and communityId are required')

  const community = await Community.findById(communityId)
  if (!community) return errorResponse(res, 404, 'Community not found')

  const isOwner = community.owner.toString() === req.user._id.toString()
  const isModerator = community.moderators.includes(req.user._id)

  if (!isOwner && !isModerator)
    return errorResponse(res, 403, 'Only owner or moderator can create channels')

  const exists = await Channel.findOne({ name, community: communityId })
  if (exists) return errorResponse(res, 400, 'Channel name already exists in this community')

  const channel = await Channel.create({
    name: name.toLowerCase().replace(/\s/g, '-'),
    description,
    community: communityId,
    createdBy: req.user._id,
  })

  return successResponse(res, 201, 'Channel created', channel)
})

// @desc    Get channels of community
// @route   GET /api/channels/:communityId
export const getChannels = expressAsyncHandler(async (req, res) => {
  const channels = await Channel.find({
    community: req.params.communityId,
  }).sort({ isDefault: -1, createdAt: 1 })

  return successResponse(res, 200, 'Channels fetched', channels)
})

// @desc    Delete channel
// @route   DELETE /api/channels/:id
export const deleteChannel = expressAsyncHandler(async (req, res) => {
  const channel = await Channel.findById(req.params.id)
  if (!channel) return errorResponse(res, 404, 'Channel not found')

  if (channel.isDefault)
    return errorResponse(res, 400, 'Cannot delete default channel')

  const community = await Community.findById(channel.community)
  const isOwner = community.owner.toString() === req.user._id.toString()

  if (!isOwner) return errorResponse(res, 403, 'Only owner can delete channels')

  await Channel.findByIdAndDelete(req.params.id)
  return successResponse(res, 200, 'Channel deleted')
})