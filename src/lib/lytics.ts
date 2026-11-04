/**
 * Sends Lytics events from the app. The collect endpoint (`/c/{account}/{stream}`) is the one
 * the Lytics JS Tag posts to, and needs no API key. The app never loads the JS Tag: Personalize
 * reads the user's Lytics audiences server-side.
 */
import type { DemoConfig } from './config';

type LyticsConfig = Pick<
  DemoConfig,
  'lyticsApiUrl' | 'lyticsAccountId' | 'lyticsCollectStream' | 'lyticsIdField'
>;

export function collectUrl(config: LyticsConfig): string {
  return `${config.lyticsApiUrl}/c/${encodeURIComponent(config.lyticsAccountId)}/${encodeURIComponent(
    config.lyticsCollectStream,
  )}`;
}

/** The event fields: the configured payload, plus the user's identity field (which always wins). */
export function eventBody(
  config: LyticsConfig,
  lyticsId: string,
  payload: Record<string, unknown>,
): Record<string, unknown> {
  return { ...payload, [config.lyticsIdField]: lyticsId };
}

/**
 * Encodes the event as `application/x-www-form-urlencoded`, like the Lytics JS Tag.
 * Lytics answers the CORS preflight that a JSON POST needs without CORS headers, so a
 * browser blocks it. A form POST is a CORS "simple request" with no preflight.
 * Non-string values are sent as JSON text.
 */
export function encodeEventForm(fields: Record<string, unknown>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined || value === null) continue;
    params.append(key, typeof value === 'string' ? value : JSON.stringify(value));
  }
  return params.toString();
}

export async function sendLyticsEvent(
  config: LyticsConfig,
  lyticsId: string,
  payload: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<void> {
  const res = await fetchImpl(collectUrl(config), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: encodeEventForm(eventBody(config, lyticsId, payload)),
  });
  if (!res.ok) {
    throw new Error(`Lytics collect returned HTTP ${res.status}`);
  }
  // Lytics drops some events with a success status and says why in this header (for example
  // "Blocked User Agent" for headless browsers). Browsers hide the header from cross-origin
  // code, so this check only works on a phone, where there is no CORS.
  const dropped = res.headers?.get?.('x-error-message');
  if (dropped) {
    throw new Error(`Lytics dropped the event: ${dropped}`);
  }
}
