import { useMemo, useState, useCallback } from 'react';
import { FlatList, Pressable, Text, TextInput, View, StyleSheet, ScrollView } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { MenuItem, VariantOption } from '../../types';
import MenuCard from '../../components/MenuCard';

const CATEGORIES = ['Semua', 'Makanan Berat', 'Camilan', 'Minuman', 'Paket Hemat'] as const;

export default function MenuScreen() {
  const db = useSQLiteContext();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('Semua');

  const load = useCallback(async () => {
    const rows = await db.getAllAsync<any>('SELECT * FROM menu_items ORDER BY created_at DESC');
    const mapped: MenuItem[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description || '',
      price: r.price,
      category: r.category,
      image: r.image || '',
      available: !!r.available,
      variants: r.variants ? (JSON.parse(r.variants) as VariantOption[]) : undefined,
    }));
    setItems(mapped);
  }, [db]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = useMemo(() => {
    return items.filter((m) => {
      const matchCat = category === 'Semua' || m.category === category;
      const matchQ = m.name.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQ;
    });
  }, [items, query, category]);

  return (
    <View style={styles.container}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Promo Hari Ini 🎉</Text>
        <Text style={styles.bannerSub}>Diskon 10% untuk semua Paket Hemat!</Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Cari menu..."
        value={query}
        onChangeText={setQuery}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={{ paddingHorizontal: 12, alignItems: 'center' }}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c}
            style={[styles.catChip, category === c && styles.catChipActive]}
            onPress={() => setCategory(c)}>
            <Text style={[styles.catText, category === c && styles.catTextActive]}>{c}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => <MenuCard item={item} />}
        contentContainerStyle={{ padding: 12 }}
        ListEmptyComponent={<Text style={styles.empty}>Menu tidak ditemukan.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  banner: { backgroundColor: '#e65100', padding: 16, margin: 12, borderRadius: 12 },
  bannerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  bannerSub: { color: '#fff', fontSize: 13, marginTop: 4 },
  search: { backgroundColor: '#fff', marginHorizontal: 12, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: '#ddd' },
  catScroll: { marginTop: 10, marginBottom: 4, height: 48 },
  catChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24, backgroundColor: '#fff', marginRight: 10, borderWidth: 1, borderColor: '#ddd', minHeight: 40, justifyContent: 'center' },
  catChipActive: { backgroundColor: '#e65100', borderColor: '#e65100' },
  catText: { color: '#333', fontSize: 13, fontWeight: '600' },
  catTextActive: { color: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#888' },
});
