import axios from 'axios'
import { API_URL } from './constants.js'

const axiosInstance = axios.create({
  baseURL: API_URL,
  withCredentials: true,
})

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('nexora_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default axiosInstance