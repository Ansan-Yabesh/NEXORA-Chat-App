import axiosInstance from '../utils/axiosInstance.js'

export const getUserById = async (id) => {
  const res = await axiosInstance.get(`/users/${id}`)
  return res.data
}

export const searchUsers = async (q) => {
  const res = await axiosInstance.get(`/users/search?q=${q}`)
  return res.data
}

export const updateProfile = async (formData) => {
  const res = await axiosInstance.put('/users/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export const updateStatus = async (status) => {
  const res = await axiosInstance.put('/users/status', { status })
  return res.data
}

export const updateOnlineStatus = async (isOnline) => {
  const res = await axiosInstance.put('/users/online', { isOnline })
  return res.data
}