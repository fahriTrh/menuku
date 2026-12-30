import { Pressable, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { MenuItem } from '../types';
import { formatRupiah } from '../utils/format';
import FoodImage from './FoodImage';

export default function MenuCard({ item }: { item: MenuItem }) {
  const router = useRouter();
  return (
    <Pressable style={styles.card} onPress={() => router.push(`/menu/${item.id}`)}>
      <FoodImage uri={item.image} style={styles.image} />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
        <View style={styles.row}>
          <Text style={styles.price}>{formatRupiah(item.price)}</Text>
          <View style={[styles.badge, item.available ? styles.badgeOk : styles.badgeOut]}>
            <Text style={styles.badgeText}>{item.available ? 'Tersedia' : 'Habis'}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  image: { width: '100%', height: 150 },
  body: { padding: 12 },
  name: { fontSize: 16, fontWeight: '700', color: '#111' },
  desc: { fontSize: 13, color: '#555', marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  price: { fontSize: 15, fontWeight: '700', color: '#e65100' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  badgeOk: { backgroundColor: '#e8f5e9' },
  badgeOut: { backgroundColor: '#ffebee' },
  badgeText: { fontSize: 11, fontWeight: '600', color: '#333' },
});