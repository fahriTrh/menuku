export type Category =
  | 'Semua'
  | 'Makanan Berat'
  | 'Camilan'
  | 'Minuman'
  | 'Paket Hemat';

export type OrderType = 'dinein' | 'takeaway' | 'delivery';
export type PaymentMethod = 'cash' | 'qris';

export type OrderStatus =
  | 'Menunggu Konfirmasi'
  | 'Sedang Disiapkan'
  | 'Siap Diambil/Diantar'
  | 'Selesai';

export interface VariantOption {
  group: string;
  choices: string[];
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Exclude<Category, 'Semua'>;
  image: string;
  available: boolean;
  variants?: VariantOption[];
}

export interface CartItem {
  cartId: string;
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  variantSelection: Record<string, string>;
  note: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  variantSelection: Record<string, string>;
  note: string;
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal: number;
  serviceFee: number;
  total: number;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  customerName: string;
}

export const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Konfirmasi',
  'Sedang Disiapkan',
  'Siap Diambil/Diantar',
  'Selesai',
];

export const ORDER_TYPE_LABEL: Record<OrderType, string> = {
  dinein: 'Makan di Tempat',
  takeaway: 'Bungkus',
  delivery: 'Antar',
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS',
};