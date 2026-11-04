import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { contentFor } from '../lib/content';
import { colors } from '../theme';

type Props = {
  lyticsId: string;
  variant: string | null;
  loading: boolean;
  onRefresh: () => void;
};

export function HomeScreen({ lyticsId, variant, loading, onRefresh }: Props) {
  const content = contentFor(variant);
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.logo}>☁ Nimbus Air</Text>
        <Text style={styles.user} numberOfLines={1}>
          {lyticsId}
        </Text>
      </View>

      <View
        style={[styles.hero, { backgroundColor: content.accent }]}
        accessibilityLabel={variant === null ? 'Default content' : 'Audience-targeted content'}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Text style={styles.badge}>{content.badge}</Text>
            <Text style={styles.title}>{content.title}</Text>
            <Text style={styles.body}>{content.body}</Text>
            <View style={styles.cta}>
              <Text style={styles.ctaText}>{content.cta}</Text>
            </View>
          </>
        )}
      </View>

      <View style={styles.row}>
        <Card title="Upcoming trip" body="SFO → JFK · Fri 08:15" />
        <Card title="Miles" body="12,480" />
      </View>

      <Pressable onPress={onRefresh} accessibilityRole="button" style={styles.refresh}>
        <Text style={styles.refreshText}>Reload content</Text>
      </Pressable>
    </View>
  );
}

function Card({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardBody}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, width: '100%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  logo: { fontSize: 20, fontWeight: '700', color: colors.sky, flexShrink: 0 },
  user: { fontSize: 12, color: colors.muted, flex: 1, textAlign: 'right' },
  hero: { borderRadius: 16, padding: 24, minHeight: 200, justifyContent: 'center', gap: 8 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  title: { color: '#fff', fontSize: 26, fontWeight: '700' },
  body: { color: '#fff', fontSize: 15, opacity: 0.95 },
  cta: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 4,
  },
  ctaText: { color: colors.ink, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 12 },
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontSize: 12, color: colors.muted },
  cardBody: { fontSize: 16, fontWeight: '600', color: colors.ink, marginTop: 4 },
  refresh: { alignSelf: 'center', padding: 8 },
  refreshText: { color: colors.skyLight, fontWeight: '600' },
});
