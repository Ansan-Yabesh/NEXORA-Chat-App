import { create } from 'zustand'

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,

  // Called on initial load — sets both notifications and count from DB
  setNotifications: (notifications, unreadCount) => set({
    notifications,
    unreadCount: unreadCount ?? notifications.filter((n) => !n.isRead).length,
  }),

  // Called when new notification arrives via socket — increments badge
  addNotification: (notification) =>
    set((state) => {
      // Avoid duplicates
      const exists = state.notifications.find((n) => n._id === notification._id)
      if (exists) return state
      return {
        notifications: [notification, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      }
    }),

  // Called when user opens notification panel + marks all read
  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    })),

  // Called when single notification is read
  markOneRead: (id) =>
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n._id === id ? { ...n, isRead: true } : n
      )
      const unreadCount = notifications.filter((n) => !n.isRead).length
      return { notifications, unreadCount }
    }),

  // Reset badge only — without changing notification list
  resetUnreadCount: () => set({ unreadCount: 0 }),
}))

export default useNotificationStore