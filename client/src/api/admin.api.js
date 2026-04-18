import axiosInstance from '../utils/axiosInstance.js'

export const getStats = async () => {
  const res = await axiosInstance.get('/admin/stats')
  return res.data
}

export const getAllUsers = async (params) => {
  const res = await axiosInstance.get('/admin/users', { params })
  return res.data
}

export const getUserDetails = async (id) => {
  const res = await axiosInstance.get(`/admin/users/${id}`)
  return res.data
}

export const blockUser = async (id) => {
  const res = await axiosInstance.put(`/admin/users/${id}/block`)
  return res.data
}

export const unblockUser = async (id) => {
  const res = await axiosInstance.put(`/admin/users/${id}/unblock`)
  return res.data
}

export const deleteUser = async (id) => {
  const res = await axiosInstance.delete(`/admin/users/${id}`)
  return res.data
}

export const getAllMessages = async (params) => {
  const res = await axiosInstance.get('/admin/messages', { params })
  return res.data
}

export const adminDeleteMessage = async (id) => {
  const res = await axiosInstance.delete(`/admin/messages/${id}`)
  return res.data
}

export const getAllCommunities = async (params) => {
  const res = await axiosInstance.get('/admin/communities', { params })
  return res.data
}

export const adminDeleteCommunity = async (id) => {
  const res = await axiosInstance.delete(`/admin/communities/${id}`)
  return res.data
}

export const adminSendDM = async (userId, text) => {
  const res = await axiosInstance.post(`/admin/dm/${userId}`, { text })
  return res.data
}