import { useCallback, useEffect, useRef, useState } from 'react';

import type { DemoConfig } from './lib/config';
import { sendLyticsEvent } from './lib/lytics';
import { clearBrowserState, fetchVariant } from './lib/personalize';
import { clearUser, loadUser, saveUser, type StoredUser } from './lib/storage';
import { watchForVariantChange } from './lib/watch';

export type AppState = {
  ready: boolean;
  user: StoredUser | null;
  /** The active variant of the home page experience; `null` means the default content. */
  variant: string | null;
  loading: boolean;
  /** True while the app waits for new content after the user joins or leaves Rewards. */
  updating: boolean;
  error: string | null;
};

const initialState: AppState = {
  ready: false,
  user: null,
  variant: null,
  loading: false,
  updating: false,
  error: null,
};

export function useDemoApp(config: DemoConfig) {
  const [state, setState] = useState<AppState>(initialState);
  const session = useRef(0); // bumped on sign-out, so a running content check stops
  const userRef = useRef<StoredUser | null>(null);
  const variantRef = useRef<string | null>(null);

  const patch = useCallback((p: Partial<AppState>) => setState((s) => ({ ...s, ...p })), []);

  const setUser = useCallback(
    async (user: StoredUser) => {
      userRef.current = user;
      await saveUser(user);
      patch({ user });
    },
    [patch],
  );

  /** One Personalize request. Keeps the user UID the edge returns, for every later request. */
  const requestVariant = useCallback(async () => {
    const user = userRef.current;
    if (!user) throw new Error('No user is signed in');
    const result = await fetchVariant(config, user.lyticsId, user.userUid);
    if (result.userUid !== user.userUid) {
      await setUser({ ...user, userUid: result.userUid });
    }
    variantRef.current = result.variant;
    return result;
  }, [config, setUser]);

  const loadContent = useCallback(async () => {
    if (!userRef.current) return;
    patch({ loading: true, error: null });
    try {
      const result = await requestVariant();
      patch({ variant: result.variant, loading: false });
    } catch {
      patch({ loading: false, error: "We couldn't load your offers. Pull down to try again." });
    }
  }, [patch, requestVariant]);

  // Restore a signed-in user on launch.
  useEffect(() => {
    loadUser().then((user) => {
      userRef.current = user;
      patch({ ready: true, user });
      if (user) loadContent();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signIn = useCallback(
    async (lyticsId: string) => {
      await setUser({ lyticsId: lyticsId.trim(), userUid: null, isRewardsMember: false });
      await loadContent();
    },
    [loadContent, setUser],
  );

  /**
   * Joins or leaves FlyStride Rewards: tells Lytics, then checks Personalize until the home page
   * content changes. Personalize reads the new Lytics audience server-side within seconds.
   */
  const setRewardsMember = useCallback(
    async (member: boolean) => {
      const user = userRef.current;
      const payload = member ? config.joinEvent : config.leaveEvent;
      if (!user || !payload) return;
      const mySession = session.current;

      await sendLyticsEvent(config, user.lyticsId, payload);
      await setUser({ ...user, isRewardsMember: member });

      // Runs in the background: the user goes back to the home page and sees it update.
      patch({ updating: true });
      watchForVariantChange({
        poll: requestVariant,
        variantOf: (r) => r.variant,
        from: variantRef.current,
        startedAt: Date.now(),
        intervalMs: config.pollIntervalMs,
        timeoutMs: config.pollTimeoutMs,
        isCancelled: () => session.current !== mySession,
        onPoll: (r) => patch({ variant: r.variant }),
      }).then((outcome) => {
        if (outcome.status !== 'cancelled') patch({ updating: false });
      });
    },
    [config, patch, requestVariant, setUser],
  );

  const signOut = useCallback(async () => {
    session.current += 1;
    userRef.current = null;
    variantRef.current = null;
    await clearUser();
    clearBrowserState();
    setState({ ...initialState, ready: true });
  }, []);

  return {
    state,
    signIn,
    signOut,
    reload: loadContent,
    joinRewards: () => setRewardsMember(true),
    leaveRewards: config.leaveEvent ? () => setRewardsMember(false) : null,
  };
}
