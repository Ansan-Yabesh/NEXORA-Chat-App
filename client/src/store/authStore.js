import { create } from 'zustand'

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('nexora_user')) || null,
  token: localStorage.getItem('nexora_token') || null,
  isAuthenticated: !!localStorage.getItem('nexora_token'),

  setAuth: (user, token) => {
    localStorage.setItem('nexora_user', JSON.stringify(user))
    if (token) localStorage.setItem('nexora_token', token)
    set({ user, token, isAuthenticated: true })
  },

  updateUser: (updatedFields) => {
    set((state) => {
      const updated = { ...state.user, ...updatedFields }
      localStorage.setItem('nexora_user', JSON.stringify(updated))
      return { user: updated }
    })
  },

  logout: () => {
    localStorage.removeItem('nexora_user')
    localStorage.removeItem('nexora_token')
    set({ user: null, token: null, isAuthenticated: false })
  },
}))

export default useAuthStore