/**
 * Personalize integration through the Personalize Edge SDK.
 *
 * The SDK works in React Native: it uses `fetch`, and it only touches cookies when `document`
 * exists (web). The app passes the user UID in explicitly on every call and keeps it in
 * AsyncStorage (localStorage on web), so the same code path runs on web and on a phone.
 *
 * Each call to `fetchVariantAliases` fetches a fresh manifest. It sends the Lytics identity as the
 * `X-Lytics-Id-Field` / `X-Lytics-Id-Value` headers, so the edge resolves Lytics audiences
 * server-side, with no Lytics JS Tag.
 */
import Personalize from '@contentstack/personalize-edge-sdk';

import type { AppConfig } from './config';

export type VariantResult = {
  userUid: string;
  /**
   * The variant aliases of every active experience the user is in, for example
   * `cs_personalize_0_0`. The Delivery API uses them to return entry variants.
   */
  variantAliases: string[];
};

type PersonalizeConfig = Pick<
  AppConfig,
  'personalizeProjectUid' | 'personalizeEdgeApiUrl' | 'lyticsIdField'
>;

export async function fetchVariantAliases(
  config: PersonalizeConfig,
  lyticsId: string,
  userUid: string | null,
): Promise<VariantResult> {
  Personalize.setEdgeApiUrl(config.personalizeEdgeApiUrl);
  const sdk = await Personalize.init(config.personalizeProjectUid, {
    userId: userUid ?? undefined,
    lyticsIdField: config.lyticsIdField,
    lyticsIdValue: lyticsId,
  });
  const resolvedUid = sdk.getUserId();
  if (!resolvedUid) {
    throw new Error('Personalize did not return a user UID');
  }
  return { userUid: resolvedUid, variantAliases: sdk.getVariantAliases() };
}

/**
 * On web the SDK also writes the user UID to a cookie, and reads it back when no UID is
 * passed. Remove it on sign-out so the next user starts fresh.
 */
export function clearBrowserState(): void {
  if (typeof document === 'undefined') return;
  for (const name of ['cs-personalize-user-uid', 'cs-personalize-manifest']) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}
