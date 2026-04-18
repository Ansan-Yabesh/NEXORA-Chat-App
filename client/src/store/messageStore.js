import { create } from 'zustand'

const useMessageStore = create((set) => ({
  messages: [],
  pinnedMessage: null,

  setMessages: (messages) => set({ messages }),
  setPinnedMessage: (msg) => set({ pinnedMessage: msg }),

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  updateMessage: (id, updates) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m._id === id ? { ...m, ...updates } : m
      ),
    })),

  removeMessage: (id) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m._id === id ? { ...m, isDeleted: true, text: 'This message was deleted' } : m
      ),
    })),
}))

export default useMessageStore