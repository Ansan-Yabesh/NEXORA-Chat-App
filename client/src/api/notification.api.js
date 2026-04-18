import axiosInstance from '../utils/axiosInstance.js'

export const getNotifications = async () => {
  const res = await axiosInstance.get('/notifications')
  return res.data
}

export const markAllRead = async () => {
  const res = await axiosInstance.put('/notifications/read')
  return res.data
}

export const markOneRead = async (id) => {
  const res = await axiosInstance.put(`/notifications/${id}/read`)
  return res.data
}