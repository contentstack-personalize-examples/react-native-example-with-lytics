import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { PresenterPanel } from './src/components/PresenterPanel';
import { parseConfig, readEnv, type DemoConfig } from './src/lib/config';
import { HomeScreen } from './src/screens/HomeScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { colors } from './src/theme';
import { useDemo } from './src/useDemo';

export default function App() {
  const result = useMemo(() => parseConfig(readEnv()), []);
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {result.ok ? <Demo config={result.config} /> : <ConfigErrors errors={result.errors} />}
    </View>
  );
}

function Demo({ config }: { config: DemoConfig }) {
  const { state, signIn, refresh, join, leave, reset } = useDemo(config);
  const { width } = useWindowDimensions();
  const wide = width >= 900;

  if (!state.ready) {
    return <ActivityIndicator style={{ marginTop: 80 }} color="#fff" />;
  }

  return (
    <ScrollView contentContainerStyle={[styles.scroll, wide && styles.scrollWide]}>
      <View style={[styles.main, wide && { flex: 3 }]}>
        {state.user ? (
          <HomeScreen
            lyticsId={state.user.lyticsId}
            variant={state.variant}
            loading={state.loadingVariant}
            onRefresh={refresh}
          />
        ) : (
          <SignInScreen idField={config.lyticsIdField} onSignIn={signIn} />
        )}
      </View>
      <View style={[styles.side, wide && { flex: 2 }]}>
        <PresenterPanel config={config} state={state} onJoin={join} onLeave={leave} onReset={reset} />
      </View>
    </ScrollView>
  );
}

function ConfigErrors({ errors }: { errors: string[] }) {
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.errorCard}>
        <Text style={styles.errorTitle}>The demo is not configured</Text>
        <Text style={styles.errorBody}>
          Copy .env.example to .env, fill it in, then restart Expo. Missing or invalid:
        </Text>
        {errors.map((e) => (
          <Text key={e} style={styles.errorItem}>
            • {e}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sky },
  scroll: { padding: 16, paddingTop: 56, gap: 16, maxWidth: 1200, width: '100%', alignSelf: 'center' },
  scrollWide: { flexDirection: 'row', alignItems: 'flex-start' },
  main: { backgroundColor: colors.cloud, borderRadius: 20, padding: 16 },
  side: {},
  errorCard: { backgroundColor: colors.card, borderRadius: 16, padding: 20, gap: 8 },
  errorTitle: { fontSize: 20, fontWeight: '700', color: colors.bad },
  errorBody: { color: colors.ink },
  errorItem: { color: colors.ink, fontFamily: 'monospace', fontSize: 13 },
});
