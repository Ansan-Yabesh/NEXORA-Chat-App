import expressAsyncHandler from 'express-async-handler'
import InviteLink from '../models/InviteLink.js'
import Community from '../models/Community.js'
import User from '../models/User.js'
import { generateInviteToken } from '../utils/generateInviteToken.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'

// Helper — check if user is owner or admin
const isOwnerOrAdmin = (community, userId, userRole) => {
  return (
    community.owner.toString() === userId.toString() ||
    userRole === 'admin'
  )
}

// @desc    Generate or regenerate invite link
// @route   POST /api/invite/generate/:communityId
export const generateInvite = expressAsyncHandler(async (req, res) => {
  const community = await Community.findById(req.params.communityId)
  if (!community) return errorResponse(res, 404, 'Community not found')

  if (!isOwnerOrAdmin(community, req.user._id, req.user.role))
    return errorResponse(res, 403, 'Only owner or admin can generate invite links')

  // Deactivate all previous invite links for this community
  await InviteLink.updateMany(
    { community: community._id },
    { isActive: false }
  )

  const token = generateInviteToken()

  const invite = await InviteLink.create({
    community: community._id,
    createdBy: req.user._id,
    token,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
  })

  const inviteUrl = `${process.env.CLIENT_URL}/invite/${token}`

  return successResponse(res, 201, 'Invite link generated', {
    inviteUrl,
    token,
    expiresAt: invite.expiresAt,
  })
})

// @desc    Get active invite link for a community
// @route   GET /api/invite/community/:communityId
export const getCommunityInvite = expressAsyncHandler(async (req, res) => {
  const community = await Community.findById(req.params.communityId)
  if (!community) return errorResponse(res, 404, 'Community not found')

  if (!isOwnerOrAdmin(community, req.user._id, req.user.role))
    return errorResponse(res, 403, 'Only owner or admin can view invite links')

  // Find active invite link
  let invite = await InviteLink.findOne({
    community: community._id,
    isActive: true,
    expiresAt: { $gt: new Date() },
  })

  // Auto generate if none exists
  if (!invite) {
    const token = generateInviteToken()
    invite = await InviteLink.create({
      community: community._id,
      createdBy: req.user._id,
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    })
  }

  const inviteUrl = `${process.env.CLIENT_URL}/invite/${invite.token}`

  return successResponse(res, 200, 'Invite link fetched', {
    inviteUrl,
    token: invite.token,
    expiresAt: invite.expiresAt,
  })
})

// @desc    Preview invite — public, no auth needed
// @route   GET /api/invite/preview/:token
export const previewInvite = expressAsyncHandler(async (req, res) => {
  const invite = await InviteLink.findOne({
    token: req.params.token,
    isActive: true,
  }).populate('community', 'name description avatar coverPhoto memberCount isPrivate')

  if (!invite) return errorResponse(res, 404, 'Invalid or expired invite link')

  if (invite.expiresAt < Date.now()) {
    invite.isActive = false
    await invite.save()
    return errorResponse(res, 400, 'Invite link has expired')
  }

  return successResponse(res, 200, 'Invite preview', {
    community: invite.community,
    expiresAt: invite.expiresAt,
  })
})

// @desc    Join via invite link
// @route   POST /api/invite/join/:token
export const joinViaInvite = expressAsyncHandler(async (req, res) => {
  const invite = await InviteLink.findOne({
    token: req.params.token,
    isActive: true,
  }).populate('community')

  if (!invite) return errorResponse(res, 404, 'Invalid or expired invite link')

  if (invite.expiresAt < Date.now()) {
    invite.isActive = false
    await invite.save()
    return errorResponse(res, 400, 'Invite link has expired')
  }

  const community = invite.community
  const isMember = community.members.some(
    (m) => m.toString() === req.user._id.toString()
  )

  if (isMember) {
    return successResponse(res, 200, 'Already a member', {
      community: {
        _id: community._id,
        name: community.name,
        avatar: community.avatar,
      },
      alreadyMember: true,
    })
  }

  community.members.push(req.user._id)
  community.memberCount += 1
  await community.save()

  await User.findByIdAndUpdate(req.user._id, {
    $push: { communities: community._id },
  })

  return successResponse(res, 200, 'Joined community via invite', {
    community: {
      _id: community._id,
      name: community.name,
      avatar: community.avatar,
    },
    alreadyMember: false,
  })
})