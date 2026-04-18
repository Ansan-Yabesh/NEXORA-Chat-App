import axiosInstance from '../utils/axiosInstance.js'

export const generateInvite = async (communityId) => {
  const res = await axiosInstance.post(`/invite/generate/${communityId}`)
  return res.data
}

export const getCommunityInvite = async (communityId) => {
  const res = await axiosInstance.get(`/invite/community/${communityId}`)
  return res.data
}

export const previewInvite = async (token) => {
  const res = await axiosInstance.get(`/invite/preview/${token}`)
  return res.data
}

export const joinViaInvite = async (token) => {
  const res = await axiosInstance.post(`/invite/join/${token}`)
  return res.data
}