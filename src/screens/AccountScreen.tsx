import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { miles } from '../lib/trip';
import { colors } from '../theme';

type Props = {
  email: string;
  isMember: boolean;
  onJoin: () => Promise<void>;
  onLeave: (() => Promise<void>) | null;
  onSignOut: () => void;
};

/** "alex.morgan@example.com" → "Alex". */
function firstName(email: string): string {
  const local = email.split('@')[0].split(/[._+-]/)[0] ?? '';
  return local ? local[0].toUpperCase() + local.slice(1) : 'there';
}

export function AccountScreen({ email, isMember, onJoin, onLeave, onSignOut }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.hello}>Hello, {firstName(email)}</Text>
          <Ionicons name="bookmark" size={20} color={colors.muted} />
        </View>
        <Text style={styles.email}>{email}</Text>
        <Text style={styles.tier}>{isMember ? 'FlyStride Rewards · Member' : 'Not a Rewards member yet'}</Text>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View>
            <Text style={styles.rowLabel}>Miles</Text>
            <Text style={styles.rowHint}>Miles never expire</Text>
          </View>
          <Text style={styles.rowValue}>{isMember ? miles.toLocaleString('en-US') : '—'}</Text>
        </View>

        <View style={styles.divider} />

        {isMember ? (
          <>
            <Text style={styles.benefits}>
              Your benefits: priority boarding, lounge access and bonus miles on every flight.
            </Text>
            {onLeave && (
              <Pressable
                onPress={() => run(onLeave)}
                disabled={busy}
                style={[styles.button, styles.buttonOutline]}
                accessibilityRole="button"
              >
                {busy ? (
                  <ActivityIndicator color={colors.link} />
                ) : (
                  <Text style={[styles.buttonText, { color: colors.link }]}>Leave FlyStride Rewards</Text>
                )}
              </Pressable>
            )}
          </>
        ) : (
          <>
            <Text style={styles.benefits}>
              Join FlyStride Rewards for free. Get priority boarding, lounge access and bonus miles.
            </Text>
            <Pressable
              onPress={() => run(onJoin)}
              disabled={busy}
              style={styles.button}
              accessibilityRole="button"
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Join FlyStride Rewards</Text>
              )}
            </Pressable>
          </>
        )}
        {error && <Text style={styles.error}>{error}</Text>}
      </View>

      <Pressable onPress={onSignOut} style={styles.signOut} accessibilityRole="button">
        <Ionicons name="log-out-outline" size={18} color={colors.link} />
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 6,
    borderTopWidth: 6,
    borderTopColor: colors.gold,
    padding: 20,
    gap: 6,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hello: { fontSize: 22, fontWeight: '700', color: colors.ink },
  email: { fontSize: 13, color: colors.muted },
  tier: { fontSize: 13, fontWeight: '600', color: colors.ink, marginTop: 4 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  rowLabel: { fontSize: 15, fontWeight: '600', color: colors.ink },
  rowHint: { fontSize: 12, color: colors.muted },
  rowValue: { fontSize: 17, fontWeight: '700', color: colors.ink },
  benefits: { fontSize: 14, color: colors.ink, lineHeight: 20 },
  button: {
    marginTop: 12,
    backgroundColor: colors.navy,
    borderRadius: 6,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.link },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  error: { color: colors.bad, fontSize: 13, marginTop: 8 },
  signOut: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', padding: 8 },
  signOutText: { color: colors.link, fontWeight: '600' },
});
