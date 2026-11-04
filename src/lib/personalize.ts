/**
 * Personalize integration through the Personalize Edge SDK.
 *
 * The SDK works in React Native: it uses `fetch`, and it only touches cookies when `document`
 * exists (web). The app passes the user UID in explicitly on every call and keeps it in
 * AsyncStorage (localStorage on web), so the same code path runs on web and on a phone.
 *
 * Each call to `fetchVariant` fetches a fresh manifest. It sends the Lytics identity as the
 * `X-Lytics-Id-Field` / `X-Lytics-Id-Value` headers, so the edge resolves Lytics audiences
 * server-side, with no Lytics JS Tag.
 */
import Personalize from '@contentstack/personalize-edge-sdk';

import type { DemoConfig } from './config';

export type VariantResult = {
  userUid: string;
  /** The active variant short UID for the demo experience; `null` means the default content. */
  variant: string | null;
};

type PersonalizeConfig = Pick<
  DemoConfig,
  'personalizeProjectUid' | 'personalizeEdgeApiUrl' | 'experienceShortUid' | 'lyticsIdField'
>;

export async function fetchVariant(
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
  return { userUid: resolvedUid, variant: sdk.getActiveVariant(config.experienceShortUid) };
}

/**
 * On web the SDK also writes the user UID to a cookie, and reads it back when no UID is
 * passed. Remove it on reset so a new demo user really starts fresh.
 */
export function clearBrowserState(): void {
  if (typeof document === 'undefined') return;
  for (const name of ['cs-personalize-user-uid', 'cs-personalize-manifest']) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  }
}

/**
 * The `cs-lytics-audiences` cookie (set by the Lytics JS Tag integration) makes the SDK send
 * `X-Live-Attributes`, which takes priority over the server-side fetch. The demo needs a clean
 * browser, so the presenter panel warns when the cookie is present.
 */
export function hasLyticsAudiencesCookie(): boolean {
  if (typeof document === 'undefined' || typeof document.cookie !== 'string') return false;
  return document.cookie.split(';').some((c) => c.trim().startsWith('cs-lytics-audiences='));
}
