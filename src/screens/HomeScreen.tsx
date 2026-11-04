import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { contentFor } from '../lib/content';
import { colors } from '../theme';

type Props = {
  variant: string | null;
  loading: boolean;
  updating: boolean;
  error: string | null;
  isRewardsMember: boolean;
  onOpenRewards: () => void;
};

export function HomeScreen({ variant, loading, updating, error, isRewardsMember, onOpenRewards }: Props) {
  const content = contentFor(variant);
  return (
    <View style={styles.wrap}>
      <View style={[styles.hero, { backgroundColor: content.accent }]}>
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

      {updating && (
        <View style={styles.updating}>
          <ActivityIndicator size="small" color={colors.skyLight} />
          <Text style={styles.updatingText}>Updating your offers…</Text>
        </View>
      )}
      {error && <Text style={styles.error}>{error}</Text>}

      <View style={styles.row}>
        <Card title="Upcoming trip" body="SFO → JFK · Fri 08:15" />
        <Card title="Miles" body="12,480" />
      </View>

      <Pressable onPress={onOpenRewards} accessibilityRole="button" style={styles.rewards}>
        <Text style={styles.rewardsTitle}>FlyStride Rewards</Text>
        <Text style={styles.rewardsBody}>
          {isRewardsMember
            ? 'You are a member. See your benefits.'
            : 'Join free for lounge access, priority boarding and more.'}
        </Text>
        <Text style={styles.rewardsLink}>{isRewardsMember ? 'View membership →' : 'Join now →'}</Text>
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
  updating: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center' },
  updatingText: { color: colors.muted, fontSize: 13 },
  error: { color: colors.bad, fontSize: 13, textAlign: 'center' },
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
  rewards: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  rewardsTitle: { fontSize: 16, fontWeight: '700', color: colors.sky },
  rewardsBody: { fontSize: 14, color: colors.ink },
  rewardsLink: { fontSize: 14, fontWeight: '600', color: colors.skyLight, marginTop: 4 },
});
