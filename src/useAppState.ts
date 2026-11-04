import { useCallback, useEffect, useRef, useState } from 'react';

import type { AppConfig } from './lib/config';
import { sendLyticsEvent } from './lib/lytics';
import { clearBrowserState, fetchVariant } from './lib/personalize';
import { clearUser, loadUser, saveUser, type StoredUser } from './lib/storage';

export type AppState = {
  ready: boolean;
  user: StoredUser | null;
  /** The active variant of the home page experience; `null` means the default content. */
  variant: string | null;
  loading: boolean;
  error: string | null;
};

const initialState: AppState = {
  ready: false,
  user: null,
  variant: null,
  loading: false,
  error: null,
};

export function useAppState(config: AppConfig) {
  const [state, setState] = useState<AppState>(initialState);
  const userRef = useRef<StoredUser | null>(null);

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
   * Joins or leaves FlyStride Rewards by sending the event to Lytics. Lytics updates the user's
   * segments, and Personalize serves the matching content the next time the app loads it.
   */
  const setRewardsMember = useCallback(
    async (member: boolean) => {
      const user = userRef.current;
      const payload = member ? config.joinEvent : config.leaveEvent;
      if (!user || !payload) return;
      await sendLyticsEvent(config, user.lyticsId, payload);
      await setUser({ ...user, isRewardsMember: member });
    },
    [config, setUser],
  );

  const signOut = useCallback(async () => {
    userRef.current = null;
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
