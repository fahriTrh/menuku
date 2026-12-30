import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider } from 'expo-sqlite';
import AuthGate from '../components/AuthGate';
import { initDatabase } from '../db/database';

export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <SQLiteProvider databaseName="menuku.db" onInit={initDatabase}>
        <AuthGate>
          <Stack>
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="register" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="menu/[id]" options={{ title: 'Detail Menu' }} />
          </Stack>
        </AuthGate>
      </SQLiteProvider>
    </>
  );
}
