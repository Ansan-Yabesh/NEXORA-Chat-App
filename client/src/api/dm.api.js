import axiosInstance from '../utils/axiosInstance.js'

export const getConversations = async () => {
  const res = await axiosInstance.get('/dm/conversations')
  return res.data
}

export const getDMMessages = async (userId, page = 1) => {
  const res = await axiosInstance.get(`/dm/${userId}?page=${page}`)
  return res.data
}

export const sendDM = async (userId, data) => {
  const res = await axiosInstance.post(`/dm/${userId}`, data)
  return res.data
}

export const deleteDM = async (messageId) => {
  const res = await axiosInstance.delete(`/dm/${messageId}`)
  return res.data
}

// ← New
export const markDMAsRead = async (userId) => {
  const res = await axiosInstance.put(`/dm/${userId}/read`)
  return res.data
}