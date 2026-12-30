import { useState, useCallback, useRef } from 'react';
import { ScrollView, Text, View, StyleSheet, Pressable, TextInput, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { MenuItem, ORDER_STATUSES, ORDER_TYPE_LABEL } from '../../types';
import { formatRupiah, generateId } from '../../utils/format';
import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';

const CATEGORIES = ['Makanan Berat', 'Camilan', 'Minuman', 'Paket Hemat'];

export default function ManageScreen() {
  const db = useSQLiteContext();
  const scrollRef = useRef<any>(null);
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [image, setImage] = useState('');
  const [available, setAvailable] = useState(true);

  const load = useCallback(async () => {
    const rows = await db.getAllAsync<any>('SELECT * FROM menu_items ORDER BY created_at DESC');
    setMenus(rows.map((r) => ({
      id: r.id, name: r.name, description: r.description || '', price: r.price,
      category: r.category, image: r.image || '', available: !!r.available,
    })));
    const orows = await db.getAllAsync<any>('SELECT * FROM orders ORDER BY created_at DESC');
    const mapped = [];
    for (const r of orows) {
      const items = await db.getAllAsync<any>('SELECT name, quantity FROM order_items WHERE order_id = ?', r.id);
      mapped.push({ ...r, items });
    }
    setOrders(mapped);
  }, [db]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const resetForm = () => {
    setEditingId(null);
    setName(''); setDesc(''); setPrice(''); setCategory(CATEGORIES[0]); setImage(''); setAvailable(true);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 1600);
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });
      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      const ext = (asset.fileName || asset.uri).split('.').pop()?.split('?')[0] || 'jpg';
      const fileName = `menu-${Date.now()}.${ext}`;
      const dest = new File(Paths.document, fileName);
      await new File(asset.uri).copy(dest);
      setImage(dest.uri);
    } catch (e: any) {
      Alert.alert('Gagal memilih gambar', e?.message || String(e));
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !price) {
      Alert.alert('Lengkapi data', 'Nama dan harga wajib diisi.');
      return;
    }
    const p = parseInt(price, 10);
    if (isNaN(p)) { Alert.alert('Harga tidak valid'); return; }
    const now = new Date().toISOString();
    if (editingId) {
      await db.runAsync(
        'UPDATE menu_items SET name=?,description=?,price=?,category=?,image=?,available=? WHERE id=?',
        name.trim(), desc.trim(), p, category, image.trim(), available ? 1 : 0, editingId
      );
    } else {
      await db.runAsync(
        'INSERT INTO menu_items (id,name,description,price,category,image,available,variants,created_at) VALUES (?,?,?,?,?,?,?,?,?)',
        'm-' + generateId(), name.trim(), desc.trim(), p, category, image.trim(), available ? 1 : 0, null, now
      );
    }
    resetForm();
    load();
    showSuccess(editingId ? 'Menu diperbarui' : 'Menu ditambahkan');
  };

  const handleEdit = (m: MenuItem) => {
    setEditingId(m.id);
    setName(m.name); setDesc(m.description); setPrice(String(m.price));
    setCategory(m.category); setImage(m.image); setAvailable(m.available);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleDelete = (id: string) => {
    Alert.alert('Hapus Menu', 'Yakin hapus menu ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: async () => { await db.runAsync('DELETE FROM menu_items WHERE id = ?', id); load(); showSuccess('Menu dihapus'); } },
    ]);
  };

  const advance = async (id: string, current: string) => {
    const idx = ORDER_STATUSES.indexOf(current as any);
    if (idx < 0 || idx === ORDER_STATUSES.length - 1) return;
    await db.runAsync('UPDATE orders SET status = ? WHERE id = ?', ORDER_STATUSES[idx + 1], id);
    load();
  };

  return (
    <View style={{ flex: 1 }}>
    <ScrollView ref={scrollRef} style={styles.container} contentContainerStyle={{ padding: 12 }}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{editingId ? 'Edit Menu' : 'Tambah Menu'}</Text>
        <TextInput style={styles.input} placeholder="Nama" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Deskripsi" value={desc} onChangeText={setDesc} />
        <TextInput style={styles.input} placeholder="Harga" value={price} onChangeText={setPrice} keyboardType="numeric" />
        <View style={styles.chipRow}>
          {CATEGORIES.map((c) => (
            <Pressable key={c} style={[styles.chip, category === c && styles.chipActive]} onPress={() => setCategory(c)}>
              <Text style={[styles.chipText, category === c && styles.chipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.imageRow}>
          <Pressable style={styles.uploadBtn} onPress={pickImage}>
            <Text style={styles.uploadText}>Upload Gambar</Text>
          </Pressable>
          <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} placeholder="atau URL Gambar" value={image} onChangeText={setImage} />
        </View>
        {image ? <Text style={styles.imageHint} numberOfLines={1}>{image}</Text> : null}
        <Pressable style={styles.toggle} onPress={() => setAvailable((v) => !v)}>
          <Text style={styles.toggleText}>Status: {available ? 'Tersedia' : 'Habis'}</Text>
        </Pressable>
        <View style={styles.rowBtns}>
          <Pressable style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>{editingId ? 'Simpan' : 'Tambah'}</Text>
          </Pressable>
          {editingId && (
            <Pressable style={styles.cancelBtn} onPress={resetForm}>
              <Text style={styles.cancelText}>Batal</Text>
            </Pressable>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Daftar Menu ({menus.length})</Text>
        {menus.map((m) => (
          <View key={m.id} style={styles.menuRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.menuName}>{m.name}</Text>
              <Text style={styles.menuMeta}>{m.category} • {formatRupiah(m.price)} • {m.available ? 'Tersedia' : 'Habis'}</Text>
            </View>
            <Pressable style={styles.smallBtn} onPress={() => handleEdit(m)}><Text style={styles.smallBtnText}>Edit</Text></Pressable>
            <Pressable style={[styles.smallBtn, styles.delBtn]} onPress={() => handleDelete(m.id)}><Text style={styles.smallBtnText}>Hapus</Text></Pressable>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pesanan Masuk ({orders.length})</Text>
        {orders.map((o) => (
          <View key={o.id} style={styles.orderRow}>
            <Text style={styles.orderId}>{o.id}</Text>
            <Text style={styles.orderMeta}>{o.customer_name} • {ORDER_TYPE_LABEL[o.order_type as keyof typeof ORDER_TYPE_LABEL]}</Text>
            <Text style={styles.orderMeta}>Status: {o.status}</Text>
            {o.status !== 'Selesai' && (
              <Pressable style={styles.advanceBtn} onPress={() => advance(o.id, o.status)}>
                <Text style={styles.advanceText}>Lanjut Status</Text>
              </Pressable>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
    {successMsg && (
      <View style={styles.overlay}>
        <View style={styles.successCard}>
          <Text style={styles.successIcon}>✅</Text>
          <Text style={styles.successText}>{successMsg}</Text>
        </View>
      </View>
    )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  section: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 8 },
  input: { backgroundColor: '#f5f5f5', padding: 10, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#ddd' },
  imageRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  uploadBtn: { backgroundColor: '#1976d2', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, marginRight: 8 },
  uploadText: { color: '#fff', fontWeight: '600', fontSize: 12 },
  imageHint: { fontSize: 11, color: '#666', marginBottom: 8 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' },
  successCard: { backgroundColor: '#fff', paddingHorizontal: 24, paddingVertical: 20, borderRadius: 16, alignItems: 'center', elevation: 6, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8 },
  successIcon: { fontSize: 32, marginBottom: 8 },
  successText: { fontSize: 15, fontWeight: '700', color: '#2e7d32' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginRight: 6, marginBottom: 6, backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#e65100', borderColor: '#e65100' },
  chipText: { color: '#333', fontSize: 12 },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  toggle: { backgroundColor: '#eee', padding: 10, borderRadius: 8, marginBottom: 8, alignItems: 'center' },
  toggleText: { fontWeight: '600' },
  rowBtns: { flexDirection: 'row' },
  saveBtn: { flex: 1, backgroundColor: '#e65100', padding: 12, borderRadius: 10, alignItems: 'center', marginRight: 6 },
  saveText: { color: '#fff', fontWeight: '700' },
  cancelBtn: { flex: 1, backgroundColor: '#888', padding: 12, borderRadius: 10, alignItems: 'center' },
  cancelText: { color: '#fff', fontWeight: '700' },
  menuRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#eee' },
  menuName: { fontWeight: '700', color: '#111' },
  menuMeta: { fontSize: 12, color: '#666', marginTop: 2 },
  smallBtn: { backgroundColor: '#1976d2', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6, marginLeft: 6 },
  delBtn: { backgroundColor: '#d32f2f' },
  smallBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  orderRow: { paddingVertical: 8, borderBottomWidth: 1, borderColor: '#eee' },
  orderId: { fontWeight: '700', color: '#e65100' },
  orderMeta: { fontSize: 12, color: '#555', marginTop: 2 },
  advanceBtn: { backgroundColor: '#1976d2', padding: 8, borderRadius: 6, alignItems: 'center', marginTop: 6 },
  advanceText: { color: '#fff', fontSize: 12, fontWeight: '600' },
});
