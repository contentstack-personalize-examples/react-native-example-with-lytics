/**
 * Demo user state, kept across app restarts. AsyncStorage uses localStorage on web.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export type StoredUser = {
  lyticsId: string;
  userUid: string | null;
};

const KEY = 'nimbus-air-demo-user';

export async function loadUser(): Promise<StoredUser | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.lyticsId !== 'string') return null;
    return { lyticsId: parsed.lyticsId, userUid: typeof parsed.userUid === 'string' ? parsed.userUid : null };
  } catch {
    return null;
  }
}

export async function saveUser(user: StoredUser): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(user));
}

export async function clearUser(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}

/** A new, unique demo identity, so every run starts as a user Lytics has never seen. */
export function newDemoLyticsId(now: number = Date.now()): string {
  const suffix = Math.random().toString(36).slice(2, 8);
  return `demo-${now}-${suffix}@nimbus-air.example`;
}
