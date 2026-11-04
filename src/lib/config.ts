/**
 * Demo configuration. Every value comes from `.env` (see `.env.example`).
 *
 * Expo inlines `EXPO_PUBLIC_*` variables at build time, and only when they are read with
 * static dot access (`process.env.EXPO_PUBLIC_X`), so each one is listed explicitly here.
 * These values end up in the app bundle: never put a secret in them.
 */

export type DemoConfig = {
  personalizeProjectUid: string;
  personalizeEdgeApiUrl: string;
  experienceShortUid: string;
  lyticsAccountId: string;
  lyticsApiUrl: string;
  lyticsCollectStream: string;
  lyticsIdField: string;
  lyticsSegment: string;
  joinEvent: Record<string, unknown>;
  leaveEvent: Record<string, unknown> | null;
  pollIntervalMs: number;
  pollTimeoutMs: number;
};

export type RawEnv = Record<string, string | undefined>;

export function readEnv(): RawEnv {
  return {
    EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID:
      process.env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID,
    EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL:
      process.env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL,
    EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EXPERIENCE_SHORT_UID:
      process.env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EXPERIENCE_SHORT_UID,
    EXPO_PUBLIC_LYTICS_ACCOUNT_ID: process.env.EXPO_PUBLIC_LYTICS_ACCOUNT_ID,
    EXPO_PUBLIC_LYTICS_API_URL: process.env.EXPO_PUBLIC_LYTICS_API_URL,
    EXPO_PUBLIC_LYTICS_COLLECT_STREAM: process.env.EXPO_PUBLIC_LYTICS_COLLECT_STREAM,
    EXPO_PUBLIC_LYTICS_ID_FIELD: process.env.EXPO_PUBLIC_LYTICS_ID_FIELD,
    EXPO_PUBLIC_LYTICS_SEGMENT: process.env.EXPO_PUBLIC_LYTICS_SEGMENT,
    EXPO_PUBLIC_LYTICS_JOIN_EVENT: process.env.EXPO_PUBLIC_LYTICS_JOIN_EVENT,
    EXPO_PUBLIC_LYTICS_LEAVE_EVENT: process.env.EXPO_PUBLIC_LYTICS_LEAVE_EVENT,
    EXPO_PUBLIC_POLL_INTERVAL_MS: process.env.EXPO_PUBLIC_POLL_INTERVAL_MS,
    EXPO_PUBLIC_POLL_TIMEOUT_MS: process.env.EXPO_PUBLIC_POLL_TIMEOUT_MS,
  };
}

const REQUIRED = [
  'EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID',
  'EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EXPERIENCE_SHORT_UID',
  'EXPO_PUBLIC_LYTICS_ACCOUNT_ID',
  'EXPO_PUBLIC_LYTICS_JOIN_EVENT',
] as const;

export type ConfigResult = { ok: true; config: DemoConfig } | { ok: false; errors: string[] };

function parseEventJson(name: string, value: string, errors: string[]) {
  try {
    const parsed = JSON.parse(value);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      errors.push(`${name} must be a JSON object, for example {"demo_join":"true"}`);
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    errors.push(`${name} is not valid JSON`);
    return null;
  }
}

function parsePositiveInt(name: string, value: string | undefined, fallback: number, errors: string[]) {
  if (!value) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) {
    errors.push(`${name} must be a positive whole number of milliseconds`);
    return fallback;
  }
  return n;
}

const trimSlash = (url: string) => url.replace(/\/+$/, '');

export function parseConfig(env: RawEnv): ConfigResult {
  const errors: string[] = [];
  for (const name of REQUIRED) {
    if (!env[name]?.trim()) errors.push(`${name} is not set`);
  }

  const joinEvent = env.EXPO_PUBLIC_LYTICS_JOIN_EVENT?.trim()
    ? parseEventJson('EXPO_PUBLIC_LYTICS_JOIN_EVENT', env.EXPO_PUBLIC_LYTICS_JOIN_EVENT, errors)
    : null;
  const leaveEvent = env.EXPO_PUBLIC_LYTICS_LEAVE_EVENT?.trim()
    ? parseEventJson('EXPO_PUBLIC_LYTICS_LEAVE_EVENT', env.EXPO_PUBLIC_LYTICS_LEAVE_EVENT, errors)
    : null;

  const pollIntervalMs = parsePositiveInt(
    'EXPO_PUBLIC_POLL_INTERVAL_MS',
    env.EXPO_PUBLIC_POLL_INTERVAL_MS,
    1500,
    errors,
  );
  const pollTimeoutMs = parsePositiveInt(
    'EXPO_PUBLIC_POLL_TIMEOUT_MS',
    env.EXPO_PUBLIC_POLL_TIMEOUT_MS,
    60000,
    errors,
  );

  if (errors.length > 0 || !joinEvent) return { ok: false, errors };

  return {
    ok: true,
    config: {
      personalizeProjectUid: env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID!.trim(),
      personalizeEdgeApiUrl: trimSlash(
        env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL?.trim() ||
          'https://personalize-edge.contentstack.com',
      ),
      experienceShortUid: env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EXPERIENCE_SHORT_UID!.trim(),
      lyticsAccountId: env.EXPO_PUBLIC_LYTICS_ACCOUNT_ID!.trim(),
      lyticsApiUrl: trimSlash(env.EXPO_PUBLIC_LYTICS_API_URL?.trim() || 'https://api.lytics.io'),
      lyticsCollectStream: env.EXPO_PUBLIC_LYTICS_COLLECT_STREAM?.trim() || 'default',
      lyticsIdField: env.EXPO_PUBLIC_LYTICS_ID_FIELD?.trim() || 'email',
      lyticsSegment: env.EXPO_PUBLIC_LYTICS_SEGMENT?.trim() || '',
      joinEvent,
      leaveEvent,
      pollIntervalMs,
      pollTimeoutMs,
    },
  };
}
