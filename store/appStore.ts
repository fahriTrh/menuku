import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  isSellerMode: boolean;
  toggleSellerMode: () => void;
  resetAll: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isSellerMode: false,
      toggleSellerMode: () => set((s) => ({ isSellerMode: !s.isSellerMode })),
      resetAll: () => set({ isSellerMode: false }),
    }),
    {
      name: 'menuku-app',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);