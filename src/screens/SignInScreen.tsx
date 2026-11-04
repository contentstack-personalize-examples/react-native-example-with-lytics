import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { newDemoLyticsId } from '../lib/storage';
import { colors } from '../theme';

type Props = {
  idField: string;
  onSignIn: (lyticsId: string) => Promise<void>;
};

export function SignInScreen({ idField, onSignIn }: Props) {
  const [lyticsId, setLyticsId] = useState(() => newDemoLyticsId());
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!lyticsId.trim() || busy) return;
    setBusy(true);
    try {
      await onSignIn(lyticsId);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.logo}>☁ Nimbus Air</Text>
      <Text style={styles.title}>Sign in</Text>
      <Text style={styles.label}>Your {idField}</Text>
      <TextInput
        value={lyticsId}
        onChangeText={setLyticsId}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={idField === 'email' ? 'email-address' : 'default'}
        style={styles.input}
        accessibilityLabel={`Lytics ${idField}`}
        onSubmitEditing={submit}
      />
      <Text style={styles.hint}>
        A new demo identity is filled in, so each run starts as a user Lytics has never seen.
      </Text>
      <Pressable
        onPress={submit}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        accessibilityRole="button"
      >
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 24,
    gap: 8,
  },
  logo: { fontSize: 18, fontWeight: '700', color: colors.sky },
  title: { fontSize: 26, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  label: { fontSize: 14, color: colors.muted },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.ink,
  },
  hint: { fontSize: 12, color: colors.muted },
  button: {
    marginTop: 12,
    backgroundColor: colors.sky,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
