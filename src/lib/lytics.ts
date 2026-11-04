/**
 * The two Lytics calls the demo makes. Neither needs a Lytics API key:
 * - the collect endpoint (`/c/{account}/{stream}`) is the one the Lytics JS Tag posts to;
 * - the profile endpoint (`/api/me/{account}/{field}/{value}`) returns the segments that
 *   are marked API-accessible in Lytics.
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

export function profileUrl(config: LyticsConfig, lyticsId: string): string {
  return `${config.lyticsApiUrl}/api/me/${encodeURIComponent(config.lyticsAccountId)}/${encodeURIComponent(
    config.lyticsIdField,
  )}/${encodeURIComponent(lyticsId)}?segments=true`;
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

export type Membership = { found: boolean; segments: string[] };

/** Lytics answers 200 with `["not_found","all"]` for a profile it doesn't know yet. */
export function parseMembership(body: unknown): Membership {
  const segments = (body as { data?: { segments?: unknown } })?.data?.segments;
  const list = Array.isArray(segments) ? segments.filter((s): s is string => typeof s === 'string') : [];
  return {
    found: !list.includes('not_found'),
    segments: list.filter((s) => s !== 'not_found' && s !== 'all'),
  };
}

export async function getMembership(
  config: LyticsConfig,
  lyticsId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<Membership> {
  const res = await fetchImpl(profileUrl(config, lyticsId));
  if (!res.ok) {
    throw new Error(`Lytics profile returned HTTP ${res.status}`);
  }
  return parseMembership(await res.json());
}
