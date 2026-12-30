import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useAuthStore } from '../store/authStore';

export default function LoginScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Lengkapi data', 'Email dan password wajib diisi.');
      return;
    }
    setLoading(true);
    try {
      const row = await db.getFirstAsync<any>(
        'SELECT id,name,email,role,phone,address FROM users WHERE email = ? AND password = ?',
        email.trim().toLowerCase(), password
      );
      if (!row) {
        Alert.alert('Gagal', 'Email atau password salah.');
        return;
      }
      setUser({ id: row.id, name: row.name, email: row.email, role: row.role, phone: row.phone || '', address: row.address || '' });
      router.replace('/(tabs)');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (e: string, p: string) => { setEmail(e); setPassword(p); };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MenuKu</Text>
      <Text style={styles.sub}>Masuk ke akun Anda</Text>

      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />

      <Pressable style={styles.btn} onPress={handleLogin} disabled={loading}>
        <Text style={styles.btnText}>{loading ? 'Memproses...' : 'Masuk'}</Text>
      </Pressable>

      <Pressable onPress={() => router.push('/register')}>
        <Text style={styles.link}>Belum punya akun? Daftar</Text>
      </Pressable>

      <View style={styles.demo}>
        <Text style={styles.demoTitle}>Akun Demo</Text>
        <Pressable style={styles.demoBtn} onPress={() => fillDemo('buyer@menuku.app', 'buyer123')}>
          <Text style={styles.demoText}>Pembeli: buyer@menuku.app / buyer123</Text>
        </Pressable>
        <Pressable style={styles.demoBtn} onPress={() => fillDemo('seller@menuku.app', 'seller123')}>
          <Text style={styles.demoText}>Penjual: seller@menuku.app / seller123</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f5f5f5' },
  title: { fontSize: 32, fontWeight: '800', color: '#e65100', textAlign: 'center' },
  sub: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 24 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#ddd', marginBottom: 12 },
  btn: { backgroundColor: '#e65100', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontWeight: '700' },
  link: { color: '#1976d2', textAlign: 'center', marginTop: 16 },
  demo: { marginTop: 32, backgroundColor: '#fff', padding: 12, borderRadius: 12 },
  demoTitle: { fontWeight: '700', marginBottom: 8, color: '#333' },
  demoBtn: { paddingVertical: 6 },
  demoText: { color: '#555', fontSize: 13 },
});
