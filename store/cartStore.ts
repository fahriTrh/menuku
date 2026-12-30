import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CartItem } from '../types';
import { generateId } from '../utils/format';

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'cartId'>) => void;
  removeItem: (cartId: string) => void;
  updateQty: (cartId: string, qty: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) =>
              i.menuItemId === item.menuItemId &&
              JSON.stringify(i.variantSelection) === JSON.stringify(item.variantSelection) &&
              i.note === item.note
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.cartId === existing.cartId ? { ...i, quantity: i.quantity + item.quantity } : i
              ),
            };
          }
          return { items: [...state.items, { ...item, cartId: generateId() }] };
        }),
      removeItem: (cartId) =>
        set((state) => ({ items: state.items.filter((i) => i.cartId !== cartId) })),
      updateQty: (cartId, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.cartId !== cartId)
              : state.items.map((i) => (i.cartId === cartId ? { ...i, quantity: qty } : i)),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'menuku-cart',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);