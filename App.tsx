import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { parseConfig, readEnv, type AppConfig } from './src/lib/config';
import { HomeScreen } from './src/screens/HomeScreen';
import { RewardsScreen } from './src/screens/RewardsScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { colors } from './src/theme';
import { useAppState } from './src/useAppState';

export default function App() {
  const result = useMemo(() => parseConfig(readEnv()), []);
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {result.ok ? <MainApp config={result.config} /> : <ConfigErrors errors={result.errors} />}
    </View>
  );
}

function MainApp({ config }: { config: AppConfig }) {
  const { state, signIn, signOut, reload, joinRewards, leaveRewards } = useAppState(config);
  const [screen, setScreen] = useState<'home' | 'rewards'>('home');

  if (!state.ready) {
    return <ActivityIndicator style={{ marginTop: 80 }} color="#fff" />;
  }

  if (!state.user) {
    return (
      <ScrollView contentContainerStyle={styles.scroll}>
        <SignInScreen onSignIn={signIn} />
      </ScrollView>
    );
  }

  const signOutAndGoHome = async () => {
    setScreen('home');
    await signOut();
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      refreshControl={<RefreshControl refreshing={false} onRefresh={reload} tintColor="#fff" />}
    >
      <View style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.logo}>☁ FlyStride</Text>
          <Pressable onPress={signOutAndGoHome} accessibilityRole="button">
            <Text style={styles.signOut}>Sign out</Text>
          </Pressable>
        </View>
        {screen === 'home' ? (
          <HomeScreen
            variant={state.variant}
            loading={state.loading}
            error={state.error}
            isRewardsMember={state.user.isRewardsMember}
            onOpenRewards={() => setScreen('rewards')}
          />
        ) : (
          <RewardsScreen
            isMember={state.user.isRewardsMember}
            onJoin={joinRewards}
            onLeave={leaveRewards}
            onBack={() => {
              setScreen('home');
              reload();
            }}
          />
        )}
      </View>
    </ScrollView>
  );
}

function ConfigErrors({ errors }: { errors: string[] }) {
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.errorCard}>
        <Text style={styles.errorTitle}>The app is not configured</Text>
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
  scroll: { padding: 16, paddingTop: 56, maxWidth: 720, width: '100%', alignSelf: 'center' },
  page: { backgroundColor: colors.cloud, borderRadius: 20, padding: 16, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logo: { fontSize: 20, fontWeight: '700', color: colors.sky },
  signOut: { color: colors.skyLight, fontWeight: '600' },
  errorCard: { backgroundColor: colors.card, borderRadius: 16, padding: 20, gap: 8 },
  errorTitle: { fontSize: 20, fontWeight: '700', color: colors.bad },
  errorBody: { color: colors.ink },
  errorItem: { color: colors.ink, fontFamily: 'monospace', fontSize: 13 },
});
