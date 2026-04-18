import axiosInstance from '../utils/axiosInstance.js'

export const getMessages = async (channelId, page = 1) => {
  const res = await axiosInstance.get(`/messages/${channelId}?page=${page}`)
  return res.data
}

export const getPinnedMessage = async (channelId) => {
  const res = await axiosInstance.get(`/messages/${channelId}/pinned`)
  return res.data
}

export const sendMessage = async (channelId, data) => {
  const res = await axiosInstance.post(`/messages/${channelId}`, data)
  return res.data
}

export const deleteMessage = async (id) => {
  const res = await axiosInstance.delete(`/messages/${id}`)
  return res.data
}

export const pinMessage = async (id) => {
  const res = await axiosInstance.put(`/messages/${id}/pin`)
  return res.data
}

export const unpinMessage = async (id) => {
  const res = await axiosInstance.put(`/messages/${id}/unpin`)
  return res.data
}