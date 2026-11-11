import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Navigation } from '../lib/content';
import { colors } from '../theme';

export type Tab = 'home' | 'trips' | 'account';

const TABS: { key: Tab; label: (n: Navigation) => string; icon: keyof typeof Ionicons.glyphMap; activeIcon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'home', label: (n) => n.homeTab, icon: 'home-outline', activeIcon: 'home' },
  { key: 'trips', label: (n) => n.tripsTab, icon: 'briefcase-outline', activeIcon: 'briefcase' },
  { key: 'account', label: (n) => n.accountTab, icon: 'person-outline', activeIcon: 'person' },
];

type Props = { navigation: Navigation; active: Tab; onChange: (tab: Tab) => void };

export function TabBar({ navigation, active, onChange }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((t) => {
        const selected = t.key === active;
        return (
          <Pressable
            key={t.key}
            onPress={() => onChange(t.key)}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={t.label(navigation)}
          >
            <Ionicons
              name={selected ? t.activeIcon : t.icon}
              size={22}
              color={selected ? colors.navy : colors.muted}
            />
            <Text style={[styles.label, selected && styles.labelActive]}>{t.label(navigation)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2 },
  label: { fontSize: 11, color: colors.muted },
  labelActive: { color: colors.navy, fontWeight: '600' },
});
