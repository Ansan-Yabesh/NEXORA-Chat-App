import { create } from 'zustand'

const useThemeStore = create((set) => ({
  isDark: localStorage.getItem('nexora_theme') !== 'light',

  toggleTheme: () => set((state) => {
    const newTheme = !state.isDark
    localStorage.setItem('nexora_theme', newTheme ? 'dark' : 'light')
    return { isDark: newTheme }
  }),
}))

export default useThemeStore