import { create } from 'zustand';

interface ChatUIState {
  selectedMode: 'general' | 'compare';
  totalMessagesSent: number;
  setSelectedMode: (mode: 'general' | 'compare') => void;
  incrementMessagesSent: () => void;
  resetSessionStats: () => void;
}

export const useChatUIStore = create<ChatUIState>((set) => ({
  selectedMode: 'general',
  totalMessagesSent: 0,
  setSelectedMode: (mode) => set({ selectedMode: mode }),
  incrementMessagesSent: () =>
    set((state) => ({ totalMessagesSent: state.totalMessagesSent + 1 })),
  resetSessionStats: () =>
    set({ selectedMode: 'general', totalMessagesSent: 0 }),
}));