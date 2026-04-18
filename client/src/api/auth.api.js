import axiosInstance from '../utils/axiosInstance.js'

export const registerUser = async (data) => {
  const res = await axiosInstance.post('/auth/register', data)
  return res.data
}

export const verifyOTP = async (data) => {
  const res = await axiosInstance.post('/auth/verify-otp', data)
  return res.data
}

export const resendOTP = async (data) => {
  const res = await axiosInstance.post('/auth/resend-otp', data)
  return res.data
}

export const loginUser = async (data) => {
  const res = await axiosInstance.post('/auth/login', data)
  return res.data
}

export const forgotPassword = async (email) => {
  const res = await axiosInstance.post('/auth/forgot-password', { email })
  return res.data
}

export const verifyForgotOTP = async (data) => {
  const res = await axiosInstance.post('/auth/forgot-password/verify', data)
  return res.data
}

export const resetPassword = async (data) => {
  const res = await axiosInstance.post('/auth/reset-password', data)
  return res.data
}

export const getMe = async () => {
  const res = await axiosInstance.get('/auth/me')
  return res.data
}

export const logoutUser = async () => {
  const res = await axiosInstance.post('/auth/logout')
  return res.data
}