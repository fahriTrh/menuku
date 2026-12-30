import { useState, useEffect } from 'react';
import { ScrollView, Text, View, StyleSheet, Pressable, TextInput, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCartStore } from '../../store/cartStore';
import { MenuItem, VariantOption } from '../../types';
import FoodImage from '../../components/FoodImage';
import { formatRupiah } from '../../utils/format';

export default function MenuDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);

  const [item, setItem] = useState<MenuItem | null>(null);
  const [variantSelection, setVariantSelection] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    (async () => {
      const row = await db.getFirstAsync<any>('SELECT * FROM menu_items WHERE id = ?', id);
      if (!row) { setItem(null); return; }
      const m: MenuItem = {
        id: row.id,
        name: row.name,
        description: row.description || '',
        price: row.price,
        category: row.category,
        image: row.image || '',
        available: !!row.available,
        variants: row.variants ? JSON.parse(row.variants) : undefined,
      };
      setItem(m);
      const init: Record<string, string> = {};
      m.variants?.forEach((v: VariantOption) => { init[v.group] = v.choices[0]; });
      setVariantSelection(init);
    })();
  }, [db, id]);

  if (!item) {
    return <View style={styles.center}><Text>Menu tidak ditemukan.</Text></View>;
  }

  const handleAdd = () => {
    if (!item.available) {
      Alert.alert('Habis', 'Menu ini sedang tidak tersedia.');
      return;
    }
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      quantity: qty,
      image: item.image,
      variantSelection,
      note,
    });
    Alert.alert('Ditambahkan', `${item.name} masuk keranjang.`, [
      { text: 'Lanjut Belanja', onPress: () => router.back() },
      { text: 'Lihat Keranjang', onPress: () => router.push('/(tabs)/cart') },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <FoodImage uri={item.image} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>{formatRupiah(item.price)}</Text>
        <Text style={styles.desc}>{item.description}</Text>
        <View style={[styles.badge, item.available ? styles.badgeOk : styles.badgeOut]}>
          <Text style={styles.badgeText}>{item.available ? 'Tersedia' : 'Habis'}</Text>
        </View>

        {item.variants?.map((v) => (
          <View key={v.group} style={styles.section}>
            <Text style={styles.sectionTitle}>{v.group}</Text>
            <View style={styles.chipRow}>
              {v.choices.map((c) => (
                <Pressable
                  key={c}
                  style={[styles.chip, variantSelection[v.group] === c && styles.chipActive]}
                  onPress={() => setVariantSelection((s) => ({ ...s, [v.group]: c }))}>
                  <Text style={[styles.chipText, variantSelection[v.group] === c && styles.chipTextActive]}>{c}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Catatan Tambahan</Text>
          <TextInput
            style={styles.note}
            placeholder="Contoh: tanpa bawang, ekstra saus..."
            value={note}
            onChangeText={setNote}
            multiline
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Jumlah</Text>
          <View style={styles.qtyRow}>
            <Pressable style={styles.qtyBtn} onPress={() => setQty((q) => Math.max(1, q - 1))}>
              <Text style={styles.qtyBtnText}>-</Text>
            </Pressable>
            <Text style={styles.qtyText}>{qty}</Text>
            <Pressable style={styles.qtyBtn} onPress={() => setQty((q) => q + 1)}>
              <Text style={styles.qtyBtnText}>+</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          style={[styles.addBtn, !item.available && styles.addBtnDisabled]}
          onPress={handleAdd}
          disabled={!item.available}>
          <Text style={styles.addBtnText}>Masuk Keranjang • {formatRupiah(item.price * qty)}</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: 260 },
  body: { padding: 16 },
  name: { fontSize: 22, fontWeight: '800', color: '#111' },
  price: { fontSize: 18, fontWeight: '700', color: '#e65100', marginTop: 4 },
  desc: { fontSize: 14, color: '#555', marginTop: 8, lineHeight: 20 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 8 },
  badgeOk: { backgroundColor: '#e8f5e9' },
  badgeOut: { backgroundColor: '#ffebee' },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#333' },
  section: { marginTop: 16 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginRight: 8, marginBottom: 8, backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#e65100', borderColor: '#e65100' },
  chipText: { color: '#333', fontSize: 13 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  note: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, padding: 10, minHeight: 60, textAlignVertical: 'top' },
  qtyRow: { flexDirection: 'row', alignItems: 'center' },
  qtyBtn: { width: 36, height: 36, borderRadius: 8, backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 18, fontWeight: '700' },
  qtyText: { marginHorizontal: 16, fontSize: 16, fontWeight: '700' },
  addBtn: { backgroundColor: '#e65100', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 24 },
  addBtnDisabled: { backgroundColor: '#bbb' },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
