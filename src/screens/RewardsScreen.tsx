import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme';

type Props = {
  isMember: boolean;
  onJoin: () => Promise<void>;
  onLeave: (() => Promise<void>) | null;
  onBack: () => void;
};

export function RewardsScreen({ isMember, onJoin, onLeave, onBack }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      onBack();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Pressable onPress={onBack} accessibilityRole="button">
        <Text style={styles.back}>← Home</Text>
      </Pressable>

      {isMember ? (
        <>
          <Text style={styles.title}>You're a FlyStride Rewards member</Text>
          <Text style={styles.body}>
            Enjoy lounge access, priority boarding and bonus miles on every flight. Your benefits apply
            to your next booking automatically.
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.title}>Join FlyStride Rewards</Text>
          <Text style={styles.body}>
            Membership is free. Members get lounge access, priority boarding, and bonus miles on every
            flight, plus early access to seasonal fares.
          </Text>
        </>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {isMember ? (
        onLeave && (
          <Pressable
            onPress={() => run(onLeave)}
            disabled={busy}
            accessibilityRole="button"
            style={[styles.button, styles.secondary]}
          >
            {busy ? (
              <ActivityIndicator color={colors.sky} />
            ) : (
              <Text style={[styles.buttonText, { color: colors.sky }]}>Leave FlyStride Rewards</Text>
            )}
          </Pressable>
        )
      ) : (
        <Pressable onPress={() => run(onJoin)} disabled={busy} accessibilityRole="button" style={styles.button}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Join now</Text>}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16, width: '100%' },
  back: { color: colors.skyLight, fontWeight: '600' },
  title: { fontSize: 26, fontWeight: '700', color: colors.ink },
  body: { fontSize: 15, lineHeight: 22, color: colors.ink },
  error: { color: colors.bad, fontSize: 13 },
  button: {
    backgroundColor: colors.sky,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.sky },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
