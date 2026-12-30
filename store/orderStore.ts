import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Order, OrderStatus } from '../types';
import { generateId } from '../utils/format';

interface OrderState {
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => string;
  updateStatus: (id: string, status: OrderStatus) => void;
  resetDemo: () => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => {
        const id = 'ORD-' + generateId().toUpperCase();
        const newOrder: Order = { ...order, id, createdAt: new Date().toISOString() };
        set((state) => ({ orders: [newOrder, ...state.orders] }));
        return id;
      },
      updateStatus: (id, status) =>
        set((state) => ({
          orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
        })),
      resetDemo: () => set({ orders: [] }),
    }),
    {
      name: 'menuku-orders',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);