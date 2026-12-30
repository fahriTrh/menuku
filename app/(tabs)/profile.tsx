import { Alert, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { initDatabase } from '../../db/database';

export default function ProfileScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const handleReset = () => {
    Alert.alert('Reset Data Demo', 'Hapus semua data dan muat ulang data demo?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: async () => {
          await db.execAsync('DELETE FROM order_items; DELETE FROM orders; DELETE FROM menu_items; DELETE FROM users;');
          await initDatabase(db);
          useCartStore.getState().clear();
          logout();
          Alert.alert('Selesai', 'Data demo telah direset. Silakan masuk kembali.');
          router.replace('/login');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(user?.name || 'DU').slice(0, 2).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{user?.name || 'Demo User'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.meta}>Peran: {user?.role === 'seller' ? 'Penjual' : 'Pembeli'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Data Demo</Text>
        <Pressable style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetText}>Reset Data Demo</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Tentang Aplikasi</Text>
        <Text style={styles.meta}>MenuKu — Aplikasi Pemesanan Makanan & Minuman. Data tersimpan di database lokal (SQLite).</Text>
      </View>

      <Pressable style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Keluar</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#e65100', alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  avatarText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  name: { fontSize: 18, fontWeight: '700', textAlign: 'center', marginTop: 8, color: '#111' },
  email: { textAlign: 'center', color: '#666', fontSize: 13 },
  meta: { color: '#666', fontSize: 13, marginTop: 4, lineHeight: 18 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 8 },
  resetBtn: { backgroundColor: '#d32f2f', padding: 12, borderRadius: 10, alignItems: 'center' },
  resetText: { color: '#fff', fontWeight: '700' },
  logoutBtn: { backgroundColor: '#555', padding: 12, borderRadius: 10, alignItems: 'center' },
  logoutText: { color: '#fff', fontWeight: '700' },
});
