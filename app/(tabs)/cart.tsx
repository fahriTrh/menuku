import { useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Pressable, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { ORDER_TYPE_LABEL, PAYMENT_LABEL, OrderType, PaymentMethod } from '../../types';
import { formatRupiah, generateId } from '../../utils/format';
import FoodImage from '../../components/FoodImage';

const SERVICE_FEE_RATE = 0.05;

export default function CartScreen() {
  const db = useSQLiteContext();
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);
  const user = useAuthStore((s) => s.user);
  const router = useRouter();

  const [orderType, setOrderType] = useState<OrderType>('dinein');
  const [payment, setPayment] = useState<PaymentMethod>('cash');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE);
  const total = subtotal + serviceFee;

  const handleCheckout = async () => {
    if (items.length === 0) return;
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Lengkapi data', 'Nama dan nomor telepon wajib diisi.');
      return;
    }
    if (orderType === 'delivery' && !address.trim()) {
      Alert.alert('Lengkapi alamat', 'Alamat wajib diisi untuk pengantaran.');
      return;
    }
    try {
      const id = 'ORD-' + generateId().toUpperCase();
      const now = new Date().toISOString();
      await db.runAsync(
        'INSERT INTO orders (id,user_id,customer_name,phone,address,subtotal,service_fee,total,order_type,payment_method,status,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
        id, user?.id || null, name.trim(), phone.trim(), address.trim(), subtotal, serviceFee, total, orderType, payment, 'Menunggu Konfirmasi', now
      );
      for (const i of items) {
        await db.runAsync(
          'INSERT INTO order_items (order_id,menu_item_id,name,price,quantity,variant_selection,note) VALUES (?,?,?,?,?,?,?)',
          id, i.menuItemId, i.name, i.price, i.quantity, JSON.stringify(i.variantSelection || {}), i.note || ''
        );
      }
      clear();
      Alert.alert('Pesanan dibuat', `ID: ${id}`, [
        { text: 'OK', onPress: () => router.push('/(tabs)/orders') },
      ]);
    } catch {
      Alert.alert('Gagal', 'Pesanan tidak dapat dibuat.');
    }
  };

  if (items.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyTitle}>Keranjang kosong</Text>
        <Text style={styles.emptySub}>Tambahkan menu dari halaman Menu.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 20 }}>
      {items.map((item) => (
        <View key={item.cartId} style={styles.card}>
          <FoodImage uri={item.image} style={styles.thumb} />
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
            {Object.keys(item.variantSelection).length > 0 && (
              <Text style={styles.variant}>{Object.entries(item.variantSelection).map(([k, v]) => `${k}: ${v}`).join(', ')}</Text>
            )}
            {item.note ? <Text style={styles.note}>Catatan: {item.note}</Text> : null}
            <Text style={styles.price}>{formatRupiah(item.price)}</Text>
            <View style={styles.qtyRow}>
              <Pressable style={styles.qtyBtn} onPress={() => updateQty(item.cartId, item.quantity - 1)}>
                <Text style={styles.qtyBtnText}>-</Text>
              </Pressable>
              <Text style={styles.qtyText}>{item.quantity}</Text>
              <Pressable style={styles.qtyBtn} onPress={() => updateQty(item.cartId, item.quantity + 1)}>
                <Text style={styles.qtyBtnText}>+</Text>
              </Pressable>
              <Pressable style={styles.remove} onPress={() => removeItem(item.cartId)}>
                <Text style={styles.removeText}>Hapus</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ))}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Pemesan</Text>
        <TextInput style={styles.input} placeholder="Nama" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Nomor Telepon" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Alamat (untuk pengantaran)" value={address} onChangeText={setAddress} multiline />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tipe Pesanan</Text>
        <View style={styles.chipRow}>
          {(Object.keys(ORDER_TYPE_LABEL) as OrderType[]).map((t) => (
            <Pressable key={t} style={[styles.chip, orderType === t && styles.chipActive]} onPress={() => setOrderType(t)}>
              <Text style={[styles.chipText, orderType === t && styles.chipTextActive]}>{ORDER_TYPE_LABEL[t]}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Metode Pembayaran</Text>
        <View style={styles.chipRow}>
          {(Object.keys(PAYMENT_LABEL) as PaymentMethod[]).map((p) => (
            <Pressable key={p} style={[styles.chip, payment === p && styles.chipActive]} onPress={() => setPayment(p)}>
              <Text style={[styles.chipText, payment === p && styles.chipTextActive]}>{PAYMENT_LABEL[p]}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.summary}>
        <View style={styles.summaryRow}><Text>Subtotal</Text><Text>{formatRupiah(subtotal)}</Text></View>
        <View style={styles.summaryRow}><Text>Biaya Layanan (5%)</Text><Text>{formatRupiah(serviceFee)}</Text></View>
        <View style={[styles.summaryRow, styles.totalRow]}><Text style={styles.totalLabel}>Total</Text><Text style={styles.totalValue}>{formatRupiah(total)}</Text></View>
      </View>

      <Pressable style={styles.checkoutBtn} onPress={handleCheckout}>
        <Text style={styles.checkoutText}>Checkout • {formatRupiah(total)}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  emptySub: { color: '#888', marginTop: 4 },
  card: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, padding: 10, marginBottom: 10 },
  thumb: { width: 70, height: 70, borderRadius: 8 },
  info: { flex: 1, marginLeft: 10 },
  name: { fontSize: 15, fontWeight: '700', color: '#111' },
  variant: { fontSize: 12, color: '#666', marginTop: 2 },
  note: { fontSize: 12, color: '#666', marginTop: 2, fontStyle: 'italic' },
  price: { fontSize: 14, fontWeight: '700', color: '#e65100', marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  qtyBtn: { width: 28, height: 28, borderRadius: 6, backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 16, fontWeight: '700' },
  qtyText: { marginHorizontal: 10, fontSize: 14, fontWeight: '700' },
  remove: { marginLeft: 12 },
  removeText: { color: '#d32f2f', fontSize: 13, fontWeight: '600' },
  section: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginTop: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 8 },
  input: { backgroundColor: '#f5f5f5', padding: 10, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#ddd' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginRight: 8, marginBottom: 8, backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#e65100', borderColor: '#e65100' },
  chipText: { color: '#333', fontSize: 13 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  summary: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginTop: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  totalRow: { borderTopWidth: 1, borderColor: '#eee', marginTop: 4, paddingTop: 8 },
  totalLabel: { fontWeight: '700', fontSize: 16 },
  totalValue: { fontWeight: '700', fontSize: 16, color: '#e65100' },
  checkoutBtn: { backgroundColor: '#e65100', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  checkoutText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
