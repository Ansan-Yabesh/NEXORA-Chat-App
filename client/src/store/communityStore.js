import { create } from 'zustand'

const useCommunityStore = create((set) => ({
  communities: [],
  myCommunities: [],
  activeCommunity: null,
  activeChannel: null,

  setCommunities: (communities) => set({ communities }),
  setMyCommunities: (myCommunities) => set({ myCommunities }),

  setActiveCommunity: (community) => set({ activeCommunity: community }),
  setActiveChannel: (channel) => set({ activeChannel: channel }),

  // Update active community members after fetching full details
  updateActiveCommunityMembers: (members) =>
    set((state) => ({
      activeCommunity: state.activeCommunity
        ? { ...state.activeCommunity, members }
        : null,
    })),

  addCommunity: (community) =>
    set((state) => ({
      myCommunities: [community, ...state.myCommunities],
    })),

  removeCommunity: (id) =>
    set((state) => ({
      myCommunities: state.myCommunities.filter((c) => c._id !== id),
    })),
}))

export default useCommunityStore