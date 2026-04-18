import expressAsyncHandler from 'express-async-handler'
import Community from '../models/Community.js'
import Channel from '../models/Channel.js'
import User from '../models/User.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { uploadToCloudinary } from '../config/cloudinary.js'

export const createCommunity = expressAsyncHandler(async (req, res) => {
  const { name, description, isPrivate } = req.body
  if (!name) return errorResponse(res, 400, 'Community name is required')

  const exists = await Community.findOne({ name })
  if (exists) return errorResponse(res, 400, 'Community name already taken')

  let avatarUrl = ''
  let coverUrl = ''

  // Upload avatar if provided
  if (req.files?.avatar?.[0]) {
    const result = await uploadToCloudinary(req.files.avatar[0].buffer, {
      folder: 'nexora/communities',
      public_id: `community_avatar_${Date.now()}`,
      transformation: [{ width: 300, height: 300, crop: 'fill' }],
    })
    avatarUrl = result.secure_url
  }

  // Upload cover if provided
  if (req.files?.coverPhoto?.[0]) {
    const result = await uploadToCloudinary(req.files.coverPhoto[0].buffer, {
      folder: 'nexora/communities',
      public_id: `community_cover_${Date.now()}`,
      transformation: [{ width: 1200, height: 400, crop: 'fill' }],
    })
    coverUrl = result.secure_url
  }

  const community = await Community.create({
    name,
    description,
    isPrivate: isPrivate === 'true' || isPrivate === true,
    owner: req.user._id,
    members: [req.user._id],
    avatar: avatarUrl,
    coverPhoto: coverUrl,
    memberCount: 1,
  })

  // Create default general channel
  await Channel.create({
    name: 'general',
    description: 'General discussion',
    community: community._id,
    createdBy: req.user._id,
    isDefault: true,
  })

  await User.findByIdAndUpdate(req.user._id, {
    $push: { communities: community._id },
  })

  const populated = await Community.findById(community._id)
    .populate('owner', 'username profilePicture')
    .populate('members', 'username profilePicture isOnline status messageCount')

  return successResponse(res, 201, 'Community created', populated)
})

export const getCommunities = expressAsyncHandler(async (req, res) => {
  const { search } = req.query
  const query = { isPrivate: false }
  if (search) query.name = { $regex: search, $options: 'i' }

  const communities = await Community.find(query)
    .populate('owner', 'username profilePicture')
    .sort({ memberCount: -1 })
    .lean()

  return successResponse(res, 200, 'Communities fetched', communities)
})

export const getMyCommunities = expressAsyncHandler(async (req, res) => {
  const communities = await Community.find({ members: req.user._id })
    .populate('owner', 'username profilePicture')
    .populate('members', 'username profilePicture isOnline status messageCount')
    .sort({ updatedAt: -1 })
    .lean()

  return successResponse(res, 200, 'My communities fetched', communities)
})

export const getCommunityById = expressAsyncHandler(async (req, res) => {
  const community = await Community.findById(req.params.id)
    .populate('owner', 'username profilePicture')
    .populate('members', 'username profilePicture isOnline status messageCount')
    .populate('moderators', 'username profilePicture')

  if (!community) return errorResponse(res, 404, 'Community not found')
  return successResponse(res, 200, 'Community fetched', community)
})

export const updateCommunity = expressAsyncHandler(async (req, res) => {
  const community = await Community.findById(req.params.id)
  if (!community) return errorResponse(res, 404, 'Community not found')

  // Only owner or admin can update
  const isOwner = community.owner.toString() === req.user._id.toString()
  const isAdmin = req.user.role === 'admin'

  if (!isOwner && !isAdmin)
    return errorResponse(res, 403, 'Only owner or admin can update community')

  const { name, description, isPrivate } = req.body

  if (name && name.trim() !== community.name) {
    const exists = await Community.findOne({
      name: name.trim(),
      _id: { $ne: community._id }
    })
    if (exists) return errorResponse(res, 400, 'Community name already taken')
    community.name = name.trim()
  }

  if (description !== undefined) community.description = description
  if (isPrivate !== undefined)
    community.isPrivate = isPrivate === 'true' || isPrivate === true

  // Upload new avatar if provided
  if (req.files?.avatar?.[0]) {
    const result = await uploadToCloudinary(req.files.avatar[0].buffer, {
      folder: 'nexora/communities',
      public_id: `community_avatar_${community._id}_${Date.now()}`,
      transformation: [{ width: 300, height: 300, crop: 'fill' }],
    })
    community.avatar = result.secure_url
  }

  // Upload new cover if provided
  if (req.files?.coverPhoto?.[0]) {
    const result = await uploadToCloudinary(req.files.coverPhoto[0].buffer, {
      folder: 'nexora/communities',
      public_id: `community_cover_${community._id}_${Date.now()}`,
      transformation: [{ width: 1200, height: 400, crop: 'fill' }],
    })
    community.coverPhoto = result.secure_url
  }

  await community.save()

  const updated = await Community.findById(community._id)
    .populate('owner', 'username profilePicture')
    .populate('members', 'username profilePicture isOnline status messageCount')

  return successResponse(res, 200, 'Community updated', updated)
})

export const deleteCommunity = expressAsyncHandler(async (req, res) => {
  const community = await Community.findById(req.params.id)
  if (!community) return errorResponse(res, 404, 'Community not found')

  const isOwner = community.owner.toString() === req.user._id.toString()
  const isAdmin = req.user.role === 'admin'
  if (!isOwner && !isAdmin) return errorResponse(res, 403, 'Not authorized')

  await User.updateMany(
    { communities: community._id },
    { $pull: { communities: community._id } }
  )
  await Channel.deleteMany({ community: community._id })
  await Community.findByIdAndDelete(req.params.id)

  return successResponse(res, 200, 'Community deleted')
})

export const joinCommunity = expressAsyncHandler(async (req, res) => {
  const community = await Community.findById(req.params.id)
  if (!community) return errorResponse(res, 404, 'Community not found')

  const isMember = community.members.includes(req.user._id)
  if (isMember) return errorResponse(res, 400, 'Already a member')

  if (community.isPrivate)
    return errorResponse(res, 403, 'Private community — use invite link')

  community.members.push(req.user._id)
  community.memberCount += 1
  await community.save()

  await User.findByIdAndUpdate(req.user._id, {
    $push: { communities: community._id },
  })

  return successResponse(res, 200, 'Joined community')
})

export const leaveCommunity = expressAsyncHandler(async (req, res) => {
  const community = await Community.findById(req.params.id)
  if (!community) return errorResponse(res, 404, 'Community not found')

  const isOwner = community.owner.toString() === req.user._id.toString()
  if (isOwner) return errorResponse(res, 400, 'Owner cannot leave — delete community instead')

  community.members = community.members.filter(
    (m) => m.toString() !== req.user._id.toString()
  )
  community.memberCount = Math.max(0, community.memberCount - 1)
  await community.save()

  await User.findByIdAndUpdate(req.user._id, {
    $pull: { communities: community._id },
  })

  return successResponse(res, 200, 'Left community')
})