import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { StatusPill } from '../components/StatusPill';
import type { Trip, TripScreenContent } from '../lib/content';
import { colors } from '../theme';

type Props = { trip: Trip | null; content: TripScreenContent };

export function TripScreen({ trip, content }: Props) {
  if (!trip) return null;
  return (
    <View>
      <Text style={styles.band}>
        {trip.fromCode} {content.routeConnector} {trip.toCode}
      </Text>

      <View style={styles.section}>
        <View style={styles.flightRow}>
          <Text style={styles.flight}>{trip.flight}</Text>
          <StatusPill label={trip.status} />
        </View>
        <Text style={styles.route}>
          {trip.fromCity} {content.routeConnector}
          {'\n'}
          {trip.toCity}
        </Text>
        <View style={styles.grid}>
          <Field label={content.boardingLabel} value={trip.boarding} />
          <Field label={content.gateLabel} value={trip.gate} />
          <Field label={content.departsLabel} value={trip.departs} />
          <Field label={content.arrivesLabel} value={trip.arrives} />
          <Field label={content.arrivalGateLabel} value={trip.arrivalGate} />
          <Field label={content.durationLabel} value={trip.duration} />
        </View>
        <Link label={content.flightStatusLink} />
      </View>

      <View style={styles.gap} />

      <View style={styles.section}>
        <Text style={styles.heading}>{content.travelersHeading}</Text>
        {trip.travelers.map((t) => (
          <View key={t.name} style={styles.traveler}>
            <Text style={styles.travelerName}>{t.name}</Text>
            <Text style={styles.seat}>{t.seat}</Text>
          </View>
        ))}
        <Link label={content.seatMapLink} />
      </View>
    </View>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );
}

function Link({ label }: { label: string }) {
  return (
    <View style={styles.link}>
      <Text style={styles.linkText}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={colors.link} />
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    backgroundColor: '#e3e6eb',
    textAlign: 'center',
    paddingVertical: 10,
    fontWeight: '600',
    color: colors.ink,
    borderBottomWidth: 3,
    borderBottomColor: colors.navy,
  },
  section: { backgroundColor: colors.card, padding: 20, gap: 12 },
  gap: { height: 8 },
  flightRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  flight: { color: colors.muted, fontSize: 14 },
  route: { fontSize: 30, fontWeight: '700', color: colors.ink, lineHeight: 36 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14, marginTop: 4 },
  field: { width: '33.33%' },
  fieldLabel: { fontSize: 12, color: colors.muted },
  fieldValue: { fontSize: 15, color: colors.ink, marginTop: 2 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  linkText: { color: colors.link, fontSize: 14, fontWeight: '600' },
  heading: { fontSize: 20, fontWeight: '700', color: colors.ink },
  traveler: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  travelerName: { fontSize: 15, color: colors.ink },
  seat: { fontSize: 15, fontWeight: '700', color: colors.ink },
});
