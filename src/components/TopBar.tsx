import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../theme';

type Props = {
  /** A screen title. Without one, the bar shows the brand wordmark. */
  title?: string;
  /** The brand name from the navigation entry; nothing is shown until it loads. */
  brandName?: string;
  onBack?: () => void;
};

export function TopBar({ title, brandName, onBack }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 10 }]}>
      <View style={styles.side}>
        {onBack && (
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" hitSlop={12}>
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </Pressable>
        )}
      </View>
      {title ? (
        <Text style={styles.title}>{title}</Text>
      ) : brandName ? (
        <View style={styles.brand}>
          <Text style={styles.wordmark}>{brandName}</Text>
          <Ionicons name="paper-plane" size={16} color="#fff" />
        </View>
      ) : null}
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.navy,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  side: { width: 32 },
  brand: { flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  wordmark: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 3, textTransform: 'uppercase' },
  title: { flex: 1, textAlign: 'center', color: '#fff', fontSize: 17, fontWeight: '600' },
});
