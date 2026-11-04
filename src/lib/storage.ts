/**
 * The signed-in user, kept across app restarts. AsyncStorage uses localStorage on web.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export type StoredUser = {
  /** The user's Lytics identity, for example their email address. */
  lyticsId: string;
  /** The Personalize user UID the edge returned, sent on every later request. */
  userUid: string | null;
  isRewardsMember: boolean;
};

const KEY = 'nimbus-air-user';

export async function loadUser(): Promise<StoredUser | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.lyticsId !== 'string') return null;
    return {
      lyticsId: parsed.lyticsId,
      userUid: typeof parsed.userUid === 'string' ? parsed.userUid : null,
      isRewardsMember: parsed.isRewardsMember === true,
    };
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
