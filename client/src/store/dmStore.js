import { create } from 'zustand'

const useDMStore = create((set) => ({
  conversations: [],
  activeConversation: null,
  dmMessages: [],

  setConversations: (conversations) => set({ conversations }),

  setActiveConversation: (conversation) => set({
    activeConversation: conversation,
    dmMessages: [],
  }),

  setDMMessages: (dmMessages) => set({ dmMessages }),

  addDMMessage: (message) =>
    set((state) => {
      const exists = state.dmMessages.find((m) => m._id === message._id)
      if (exists) return state
      return { dmMessages: [...state.dmMessages, message] }
    }),

  removeDMMessage: (messageId) =>
    set((state) => ({
      dmMessages: state.dmMessages.map((m) =>
        m._id === messageId
          ? { ...m, isDeleted: true, text: 'This message was deleted' }
          : m
      ),
    })),

  // Called when new DM arrives — update conversation list
  updateConversationLastMessage: (message) =>
    set((state) => {
      const convId = message.conversationId
      const myId = message.receiver?._id || message.receiver

      const exists = state.conversations.find((c) => c.conversationId === convId)

      if (exists) {
        return {
          conversations: state.conversations.map((c) => {
            if (c.conversationId !== convId) return c

            // Only increment unread if I am the receiver
            // AND this conversation is NOT currently active
            const isActive = state.activeConversation?.conversationId === convId
            const isReceiver = message.receiver?._id === myId ||
              message.receiver === myId

            return {
              ...c,
              lastMessage: message,
              unreadCount: isActive || !isReceiver
                ? c.unreadCount
                : c.unreadCount + 1,
            }
          }),
        }
      }

      // New conversation — add to list
      const otherUser = message.sender
      return {
        conversations: [
          {
            conversationId: convId,
            otherUser,
            lastMessage: message,
            unreadCount: 1,
          },
          ...state.conversations,
        ],
      }
    }),

  // Called when user opens a conversation — reset unread to 0
  clearUnread: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.conversationId === conversationId
          ? { ...c, unreadCount: 0 }
          : c
      ),
    })),
}))

export default useDMStore