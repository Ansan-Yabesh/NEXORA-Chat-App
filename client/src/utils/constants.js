// Safe API URL with fallback
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

// Google OAuth URL — built safely
export const GOOGLE_AUTH_URL = `${API_URL}/auth/google`