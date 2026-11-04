import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { TabBar, type Tab } from './src/components/TabBar';
import { TopBar } from './src/components/TopBar';
import { parseConfig, readEnv, type AppConfig } from './src/lib/config';
import { AccountScreen } from './src/screens/AccountScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { TripScreen } from './src/screens/TripScreen';
import { colors } from './src/theme';
import { useAppState } from './src/useAppState';

export default function App() {
  const result = useMemo(() => parseConfig(readEnv()), []);
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.outer}>
        <View style={styles.app}>
          {result.ok ? <MainApp config={result.config} /> : <ConfigErrors errors={result.errors} />}
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const TITLES: Record<Tab, string | undefined> = {
  home: undefined,
  trips: 'Trip details',
  account: 'My account',
};

function MainApp({ config }: { config: AppConfig }) {
  const { state, signIn, signOut, reload, joinRewards, leaveRewards } = useAppState(config);
  const [tab, setTab] = useState<Tab>('home');

  if (!state.ready) {
    return <ActivityIndicator style={{ marginTop: 120 }} color={colors.navy} />;
  }

  if (!state.user) {
    return (
      <>
        <TopBar />
        <ScrollView style={styles.content}>
          <SignInScreen onSignIn={signIn} />
        </ScrollView>
      </>
    );
  }

  const go = (next: Tab) => {
    setTab(next);
    // Load fresh content each time the home page opens, so it reflects the user's audiences.
    if (next === 'home') reload();
  };

  const signOutAndReset = async () => {
    setTab('home');
    await signOut();
  };

  return (
    <>
      <TopBar title={TITLES[tab]} onBack={tab === 'home' ? undefined : () => go('home')} />
      <ScrollView
        style={styles.content}
        refreshControl={
          tab === 'home' ? (
            <RefreshControl refreshing={state.loading} onRefresh={reload} tintColor={colors.navy} />
          ) : undefined
        }
      >
        {tab === 'home' && (
          <HomeScreen variant={state.variant} loading={state.loading} error={state.error} onNavigate={go} />
        )}
        {tab === 'trips' && <TripScreen />}
        {tab === 'account' && (
          <AccountScreen
            email={state.user.lyticsId}
            isMember={state.user.isRewardsMember}
            onJoin={joinRewards}
            onLeave={leaveRewards}
            onSignOut={signOutAndReset}
          />
        )}
      </ScrollView>
      <TabBar active={tab} onChange={go} />
    </>
  );
}

function ConfigErrors({ errors }: { errors: string[] }) {
  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 64 }}>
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
  // On a wide browser window, show the app at phone width in the middle.
  outer: { flex: 1, backgroundColor: colors.navyDeep, alignItems: 'center' },
  app: { flex: 1, width: '100%', maxWidth: 480, backgroundColor: colors.background, overflow: 'hidden' },
  content: { flex: 1 },
  errorCard: { backgroundColor: colors.card, borderRadius: 6, padding: 20, gap: 8 },
  errorTitle: { fontSize: 20, fontWeight: '700', color: colors.bad },
  errorBody: { color: colors.ink },
  errorItem: { color: colors.ink, fontFamily: 'monospace', fontSize: 13 },
});
