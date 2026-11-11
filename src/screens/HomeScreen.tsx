import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { StatusPill } from '../components/StatusPill';
import type { HomeContent } from '../lib/content';
import { colors } from '../theme';
import type { Tab } from '../components/TabBar';

type Props = {
  /** The home screen entry from Contentstack, for the user's experiences; `null` until it loads. */
  home: HomeContent | null;
  loading: boolean;
  error: string | null;
  onNavigate: (tab: Tab) => void;
};

/** Alternating backgrounds for the tiles. */
const TILE_TINTS = ['#dbe7f6', '#e6e9ef'];

export function HomeScreen({ home, loading, error, onNavigate }: Props) {
  const offer = home?.offer ?? null;
  const trip = home?.trip ?? null;
  return (
    <View>
      {trip && home && (
        <View style={styles.tripCard}>
          <Text style={styles.date}>{trip.date}</Text>
          <Text style={styles.route}>
            {trip.fromCity} → {trip.toCity}
          </Text>
          <View style={styles.divider} />
          <Text style={styles.checkedIn}>{trip.checkInStatus}</Text>
          <View style={styles.flightRow}>
            <Text style={styles.flight}>{trip.flight}</Text>
            <Text style={styles.sep}>|</Text>
            <StatusPill label={trip.status} />
          </View>
          <View style={styles.timesRow}>
            <View style={styles.timeCol}>
              <Text style={styles.timeLabel}>{home.boardTimeLabel}</Text>
              <Text style={styles.timeValue}>{trip.boarding}</Text>
            </View>
            <View style={styles.timeCol}>
              <Text style={styles.timeLabel}>{home.gateLabel}</Text>
              <Text style={styles.timeValue}>{trip.gate}</Text>
            </View>
          </View>
          <View style={styles.actions}>
            {home.quickActions.map((a) => (
              <Action key={a.label} icon={a.icon} label={a.label} onPress={() => onNavigate('trips')} />
            ))}
          </View>
        </View>
      )}

      <View style={styles.body}>
        {error && <Text style={styles.error}>{error}</Text>}

        {(loading || offer) && (
          <Pressable
            style={styles.offer}
            onPress={offer ? () => onNavigate(offer.target) : undefined}
            disabled={!offer}
            accessibilityRole="button"
            accessibilityLabel={offer?.title}
          >
            {loading || !offer ? (
              <ActivityIndicator color={colors.navy} />
            ) : (
              <>
                <View style={styles.offerIcon}>
                  <Ionicons name={offer.icon} size={22} color={colors.navy} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.offerEyebrow}>{offer.eyebrow}</Text>
                  <Text style={styles.offerTitle}>{offer.title}</Text>
                  <Text style={styles.offerBody}>{offer.body}</Text>
                  <Text style={styles.offerCta}>{offer.cta} ›</Text>
                </View>
              </>
            )}
          </Pressable>
        )}

        {home && (
          <>
            <Text style={styles.sectionTitle}>{home.sectionHeading}</Text>
            <View style={styles.tiles}>
              {home.tiles.map((t, i) => (
                <Tile key={t.title} icon={t.icon} title={t.title} tint={TILE_TINTS[i % TILE_TINTS.length]} />
              ))}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

function Action({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.action} accessibilityRole="button" accessibilityLabel={label}>
      <View style={styles.actionCircle}>
        <Ionicons name={icon} size={22} color="#fff" />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function Tile({ icon, title, tint }: { icon: keyof typeof Ionicons.glyphMap; title: string; tint: string }) {
  return (
    <View style={styles.tile}>
      <View style={[styles.tileImage, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={36} color={colors.navy} />
      </View>
      <Text style={styles.tileTitle}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tripCard: {
    backgroundColor: colors.navySoft,
    margin: 16,
    marginBottom: 0,
    borderRadius: 6,
    padding: 20,
    alignItems: 'center',
  },
  date: { color: '#dfe6f0', fontSize: 14 },
  route: { color: '#fff', fontSize: 16, fontWeight: '600', marginTop: 4 },
  divider: { height: 1, alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.25)', marginVertical: 16 },
  checkedIn: { color: '#fff', fontSize: 20, fontWeight: '600' },
  flightRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  flight: { color: '#fff', fontSize: 14 },
  sep: { color: 'rgba(255,255,255,0.5)' },
  timesRow: { flexDirection: 'row', gap: 40, marginTop: 16 },
  timeCol: { alignItems: 'center' },
  timeLabel: { color: '#c3cedd', fontSize: 11, letterSpacing: 0.5, textTransform: 'uppercase' },
  timeValue: { color: '#fff', fontSize: 18, fontWeight: '700', marginTop: 2 },
  actions: { flexDirection: 'row', justifyContent: 'space-around', alignSelf: 'stretch', marginTop: 20 },
  action: { alignItems: 'center', gap: 6, width: 90 },
  actionCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: { color: '#fff', fontSize: 12 },
  body: { padding: 16, gap: 16 },
  error: { color: colors.bad, fontSize: 13, textAlign: 'center' },
  offer: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.link,
    borderRadius: 6,
    padding: 16,
    minHeight: 96,
    alignItems: 'center',
  },
  offerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e8edf7',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  offerEyebrow: { fontSize: 12, color: colors.muted, fontWeight: '600', textTransform: 'uppercase' },
  offerTitle: { fontSize: 17, fontWeight: '700', color: colors.ink },
  offerBody: { fontSize: 14, color: colors.ink },
  offerCta: { fontSize: 14, color: colors.link, fontWeight: '600', marginTop: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.ink },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  tileImage: { height: 90, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { padding: 10, fontSize: 13, fontWeight: '600', color: colors.ink },
});
