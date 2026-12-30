import { useState, useCallback } from 'react';
import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useAuthStore } from '../../store/authStore';
import { ORDER_STATUSES, ORDER_TYPE_LABEL, PAYMENT_LABEL } from '../../types';
import { formatRupiah } from '../../utils/format';

interface OrderItem { name: string; quantity: number; }
interface Order { id: string; customer_name: string; phone: string; subtotal: number; serviceFee: number; total: number; orderType: string; paymentMethod: string; status: string; createdAt: string; items: OrderItem[]; }

export default function OrdersScreen() {
  const db = useSQLiteContext();
  const user = useAuthStore((s) => s.user);
  const isSeller = user?.role === 'seller';
  const [orders, setOrders] = useState<Order[]>([]);

  const load = useCallback(async () => {
    const rows = await db.getAllAsync<any>('SELECT * FROM orders ORDER BY created_at DESC');
    const mapped: Order[] = [];
    for (const r of rows) {
      const items = await db.getAllAsync<any>('SELECT name, quantity FROM order_items WHERE order_id = ?', r.id);
      mapped.push({
        id: r.id,
        customer_name: r.customer_name,
        phone: r.phone || '',
        subtotal: r.subtotal,
        serviceFee: r.service_fee,
        total: r.total,
        orderType: r.order_type,
        paymentMethod: r.payment_method,
        status: r.status,
        createdAt: r.created_at,
        items: items.map((i) => ({ name: i.name, quantity: i.quantity })),
      });
    }
    setOrders(mapped);
  }, [db]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const advance = async (id: string, current: string) => {
    const idx = ORDER_STATUSES.indexOf(current as any);
    if (idx < 0 || idx === ORDER_STATUSES.length - 1) return;
    await db.runAsync('UPDATE orders SET status = ? WHERE id = ?', ORDER_STATUSES[idx + 1], id);
    load();
  };

  if (orders.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Belum ada pesanan</Text>
        <Text style={styles.emptySub}>Pesanan Anda akan muncul di sini.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 12 }}>
      {orders.map((o) => (
        <View key={o.id} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.id}>{o.id}</Text>
            <Text style={styles.date}>{new Date(o.createdAt).toLocaleString('id-ID')}</Text>
          </View>
          <Text style={styles.meta}>{ORDER_TYPE_LABEL[o.orderType as keyof typeof ORDER_TYPE_LABEL]} • {PAYMENT_LABEL[o.paymentMethod as keyof typeof PAYMENT_LABEL]}</Text>
          <Text style={styles.customer}>Pemesan: {o.customer_name} ({o.phone})</Text>
          {o.items.map((it, idx) => (
            <Text key={idx} style={styles.item}>• {it.name} x{it.quantity}</Text>
          ))}
          <Text style={styles.total}>Total: {formatRupiah(o.total)}</Text>

          <View style={styles.stepper}>
            {ORDER_STATUSES.map((st, idx) => {
              const active = ORDER_STATUSES.indexOf(o.status as any) >= idx;
              return (
                <View key={st} style={styles.step}>
                  <View style={[styles.dot, active && styles.dotActive]} />
                  <Text style={[styles.stepLabel, active && styles.stepLabelActive]} numberOfLines={2}>{st}</Text>
                </View>
              );
            })}
          </View>

          <Text style={styles.status}>Status: {o.status}</Text>

          {isSeller && o.status !== 'Selesai' && (
            <Pressable style={styles.advanceBtn} onPress={() => advance(o.id, o.status)}>
              <Text style={styles.advanceText}>Lanjut Status (Mode Penjual)</Text>
            </Pressable>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  emptySub: { color: '#888', marginTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  id: { fontWeight: '700', color: '#e65100' },
  date: { fontSize: 11, color: '#888' },
  meta: { fontSize: 13, color: '#555', marginTop: 4 },
  customer: { fontSize: 12, color: '#555', marginTop: 2 },
  item: { fontSize: 13, color: '#333', marginTop: 2 },
  total: { fontWeight: '700', marginTop: 6, color: '#111' },
  stepper: { flexDirection: 'row', marginTop: 12, alignItems: 'flex-start' },
  step: { flex: 1, alignItems: 'center', position: 'relative' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#ddd', marginBottom: 4 },
  dotActive: { backgroundColor: '#e65100' },
  stepLabel: { fontSize: 9, color: '#888', textAlign: 'center' },
  stepLabelActive: { color: '#e65100', fontWeight: '600' },
  status: { marginTop: 8, fontSize: 13, fontWeight: '600', color: '#333' },
  advanceBtn: { backgroundColor: '#1976d2', padding: 10, borderRadius: 8, alignItems: 'center', marginTop: 8 },
  advanceText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
