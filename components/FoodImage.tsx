import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';

interface Props {
  uri: string;
  style?: any;
  contentFit?: 'cover' | 'contain' | 'fill';
}

export default function FoodImage({ uri, style, contentFit = 'cover' }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <View style={[style, styles.fallback]}>
        <Text style={styles.fallbackText}>🍽️</Text>
      </View>
    );
  }
  return (
    <Image
      source={{ uri }}
      style={style}
      contentFit={contentFit}
      transition={200}
      onError={() => setFailed(true)}
    />
  );
}

const styles = StyleSheet.create({
  fallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: '#eee' },
  fallbackText: { fontSize: 32 },
});