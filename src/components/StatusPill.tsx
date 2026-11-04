import { StyleSheet, Text } from 'react-native';

import { colors } from '../theme';

export function StatusPill({ label }: { label: string }) {
  return <Text style={styles.pill}>{label.toUpperCase()}</Text>;
}

const styles = StyleSheet.create({
  pill: {
    backgroundColor: colors.green,
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    overflow: 'hidden',
  },
});
