import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useAuthStore } from '../store/authStore';
import { generateId } from '../utils/format';

export default function RegisterScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Lengkapi data', 'Nama, email, dan password wajib diisi.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Password tidak cocok', 'Ulangi password dengan benar.');
      return;
    }
    setLoading(true);
    try {
      const exists = await db.getFirstAsync<any>('SELECT id FROM users WHERE email = ?', email.trim().toLowerCase());
      if (exists) {
        Alert.alert('Email sudah terdaftar', 'Gunakan email lain.');
        return;
      }
      const id = 'u-' + generateId();
      const now = new Date().toISOString();
      await db.runAsync(
        'INSERT INTO users (id,name,email,password,role,phone,address,created_at) VALUES (?,?,?,?,?,?,?,?)',
        id, name.trim(), email.trim().toLowerCase(), password, 'buyer', '', '', now
      );
      setUser({ id, name: name.trim(), email: email.trim().toLowerCase(), role: 'buyer', phone: '', address: '' });
      router.replace('/(tabs)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daftar Akun</Text>
      <TextInput style={styles.input} placeholder="Nama" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <TextInput style={styles.input} placeholder="Ulangi Password" value={confirm} onChangeText={setConfirm} secureTextEntry />
      <Pressable style={styles.btn} onPress={handleRegister} disabled={loading}>
        <Text style={styles.btnText}>{loading ? 'Memproses...' : 'Daftar'}</Text>
      </Pressable>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.link}>Sudah punya akun? Masuk</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: '800', color: '#e65100', textAlign: 'center', marginBottom: 24 },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#ddd', marginBottom: 12 },
  btn: { backgroundColor: '#e65100', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontWeight: '700' },
  link: { color: '#1976d2', textAlign: 'center', marginTop: 16 },
});
