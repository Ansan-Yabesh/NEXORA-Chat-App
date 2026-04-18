import axiosInstance from '../utils/axiosInstance.js'

export const createChannel = async (data) => {
  const res = await axiosInstance.post('/channels', data)
  return res.data
}

export const getChannels = async (communityId) => {
  const res = await axiosInstance.get(`/channels/${communityId}`)
  return res.data
}

export const deleteChannel = async (id) => {
  const res = await axiosInstance.delete(`/channels/${id}`)
  return res.data
}