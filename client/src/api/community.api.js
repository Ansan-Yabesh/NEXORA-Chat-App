import axiosInstance from '../utils/axiosInstance.js'

export const createCommunity = async (formData) => {
  const res = await axiosInstance.post('/communities', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export const getCommunities = async (search = '') => {
  const res = await axiosInstance.get(`/communities?search=${search}`)
  return res.data
}

export const getMyCommunities = async () => {
  const res = await axiosInstance.get('/communities/my')
  return res.data
}

export const getCommunityById = async (id) => {
  const res = await axiosInstance.get(`/communities/${id}`)
  return res.data
}

export const updateCommunity = async (id, formData) => {
  const res = await axiosInstance.put(`/communities/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data
}

export const deleteCommunity = async (id) => {
  const res = await axiosInstance.delete(`/communities/${id}`)
  return res.data
}

export const joinCommunity = async (id) => {
  const res = await axiosInstance.post(`/communities/${id}/join`)
  return res.data
}

export const leaveCommunity = async (id) => {
  const res = await axiosInstance.post(`/communities/${id}/leave`)
  return res.data
}