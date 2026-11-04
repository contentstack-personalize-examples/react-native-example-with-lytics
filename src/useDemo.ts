import { useCallback, useEffect, useRef, useState } from 'react';

import type { DemoConfig } from './lib/config';
import { getMembership, sendLyticsEvent, type Membership } from './lib/lytics';
import { clearBrowserState, fetchVariant } from './lib/personalize';
import { clearUser, loadUser, saveUser, type StoredUser } from './lib/storage';
import { watchForVariantChange } from './lib/watch';

export type Timing = {
  action: 'join' | 'leave';
  status: 'running' | 'changed' | 'timeout';
  elapsedMs: number;
  polls: number;
};

export type DemoState = {
  ready: boolean;
  user: StoredUser | null;
  variant: string | null;
  /** True until the first manifest for this user has come back. */
  loadingVariant: boolean;
  membership: Membership | null;
  membershipError: string | null;
  timing: Timing | null;
  history: Timing[];
  error: string | null;
};

const initialState: DemoState = {
  ready: false,
  user: null,
  variant: null,
  loadingVariant: false,
  membership: null,
  membershipError: null,
  timing: null,
  history: [],
  error: null,
};

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function useDemo(config: DemoConfig) {
  const [state, setState] = useState<DemoState>(initialState);
  const generation = useRef(0); // bumped on reset, so a running watch stops
  const userRef = useRef<StoredUser | null>(null);

  const patch = useCallback((p: Partial<DemoState>) => setState((s) => ({ ...s, ...p })), []);

  const refreshMembership = useCallback(
    async (lyticsId: string) => {
      try {
        const membership = await getMembership(config, lyticsId);
        patch({ membership, membershipError: null });
        return membership;
      } catch (e) {
        patch({ membershipError: message(e) });
        return null;
      }
    },
    [config, patch],
  );

  /** One manifest request. Stores the user UID the edge returns, for every later request. */
  const requestVariant = useCallback(async () => {
    const user = userRef.current;
    if (!user) throw new Error('No user is signed in');
    const result = await fetchVariant(config, user.lyticsId, user.userUid);
    if (result.userUid !== user.userUid) {
      const updated = { ...user, userUid: result.userUid };
      userRef.current = updated;
      await saveUser(updated);
      patch({ user: updated });
    }
    return result;
  }, [config, patch]);

  const refresh = useCallback(async () => {
    const user = userRef.current;
    if (!user) return;
    patch({ loadingVariant: true, error: null });
    try {
      const result = await requestVariant();
      patch({ variant: result.variant, loadingVariant: false });
    } catch (e) {
      patch({ loadingVariant: false, error: `Personalize: ${message(e)}` });
    }
    await refreshMembership(user.lyticsId);
  }, [patch, refreshMembership, requestVariant]);

  // Restore a signed-in user on launch.
  useEffect(() => {
    loadUser().then((user) => {
      userRef.current = user;
      patch({ ready: true, user });
      if (user) refresh();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signIn = useCallback(
    async (lyticsId: string) => {
      const user = { lyticsId: lyticsId.trim(), userUid: null };
      userRef.current = user;
      await saveUser(user);
      patch({ user, variant: null, membership: null, timing: null, history: [] });
      await refresh();
    },
    [patch, refresh],
  );

  const runEvent = useCallback(
    async (action: 'join' | 'leave') => {
      const user = userRef.current;
      const payload = action === 'join' ? config.joinEvent : config.leaveEvent;
      if (!user || !payload) return;
      const myGeneration = generation.current;
      const from = state.variant;

      patch({ error: null, timing: { action, status: 'running', elapsedMs: 0, polls: 0 } });
      const startedAt = Date.now();
      try {
        await sendLyticsEvent(config, user.lyticsId, payload);
      } catch (e) {
        patch({ timing: null, error: `Lytics: ${message(e)}` });
        return;
      }

      const outcome = await watchForVariantChange({
        poll: async () => {
          const [result] = await Promise.all([requestVariant(), refreshMembership(user.lyticsId)]);
          return result;
        },
        variantOf: (r) => r.variant,
        from,
        startedAt,
        intervalMs: config.pollIntervalMs,
        timeoutMs: config.pollTimeoutMs,
        isCancelled: () => generation.current !== myGeneration,
        onPoll: (r, elapsedMs) =>
          setState((s) => ({
            ...s,
            variant: r.variant,
            timing: s.timing ? { ...s.timing, elapsedMs, polls: s.timing.polls + 1 } : s.timing,
          })),
      });

      if (outcome.status === 'cancelled') return;
      const timing: Timing = {
        action,
        status: outcome.status,
        elapsedMs: outcome.elapsedMs,
        polls: outcome.polls,
      };
      setState((s) => ({ ...s, timing, history: [timing, ...s.history].slice(0, 5) }));
    },
    [config, patch, refreshMembership, requestVariant, state.variant],
  );

  const reset = useCallback(async () => {
    generation.current += 1;
    userRef.current = null;
    await clearUser();
    clearBrowserState();
    setState({ ...initialState, ready: true });
  }, []);

  return {
    state,
    signIn,
    refresh,
    join: () => runEvent('join'),
    leave: config.leaveEvent ? () => runEvent('leave') : null,
    reset,
  };
}
