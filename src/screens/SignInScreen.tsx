import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { SignInContent } from '../lib/content';
import { colors } from '../theme';

type Props = {
  content: SignInContent;
  onSignIn: (email: string) => Promise<void>;
};

export function SignInScreen({ content, onSignIn }: Props) {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const valid = /\S+@\S+\.\S+/.test(email.trim());

  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    try {
      await onSignIn(email);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{content.heading}</Text>
      <Text style={styles.subtitle}>{content.subheading}</Text>
      <Text style={styles.label}>{content.emailLabel}</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder={content.emailPlaceholder}
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        keyboardType="email-address"
        style={styles.input}
        accessibilityLabel={content.emailLabel}
        onSubmitEditing={submit}
      />
      <Pressable
        onPress={submit}
        disabled={!valid}
        style={({ pressed }) => [styles.button, !valid && { opacity: 0.5 }, pressed && { opacity: 0.85 }]}
        accessibilityRole="button"
      >
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{content.buttonLabel}</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 20, gap: 8 },
  title: { fontSize: 26, fontWeight: '700', color: colors.ink },
  subtitle: { fontSize: 14, color: colors.muted, marginBottom: 12 },
  label: { fontSize: 14, color: colors.muted },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.ink,
  },
  button: {
    marginTop: 12,
    backgroundColor: colors.navy,
    borderRadius: 6,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
