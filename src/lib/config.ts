/**
 * App configuration. Every value comes from `.env` (see `.env.example`).
 *
 * Expo inlines `EXPO_PUBLIC_*` variables at build time, and only when they are read with
 * static dot access (`process.env.EXPO_PUBLIC_X`), so each one is listed explicitly here.
 * These values end up in the app bundle. The delivery token is read-only and is meant for
 * client apps, but never put a management token or any other secret in them.
 */

export type AppConfig = {
  stackApiKey: string;
  deliveryToken: string;
  environment: string;
  deliveryApiHost: string;
  personalizeProjectUid: string;
  personalizeEdgeApiUrl: string;
  lyticsAccountId: string;
  lyticsApiUrl: string;
  lyticsCollectStream: string;
  lyticsIdField: string;
  joinEvent: Record<string, unknown>;
  leaveEvent: Record<string, unknown> | null;
};

export type RawEnv = Record<string, string | undefined>;

export function readEnv(): RawEnv {
  return {
    EXPO_PUBLIC_CONTENTSTACK_API_KEY: process.env.EXPO_PUBLIC_CONTENTSTACK_API_KEY,
    EXPO_PUBLIC_CONTENTSTACK_DELIVERY_TOKEN: process.env.EXPO_PUBLIC_CONTENTSTACK_DELIVERY_TOKEN,
    EXPO_PUBLIC_CONTENTSTACK_ENVIRONMENT: process.env.EXPO_PUBLIC_CONTENTSTACK_ENVIRONMENT,
    EXPO_PUBLIC_CONTENTSTACK_DELIVERY_API_HOST: process.env.EXPO_PUBLIC_CONTENTSTACK_DELIVERY_API_HOST,
    EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID:
      process.env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID,
    EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL:
      process.env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL,
    EXPO_PUBLIC_LYTICS_ACCOUNT_ID: process.env.EXPO_PUBLIC_LYTICS_ACCOUNT_ID,
    EXPO_PUBLIC_LYTICS_API_URL: process.env.EXPO_PUBLIC_LYTICS_API_URL,
    EXPO_PUBLIC_LYTICS_COLLECT_STREAM: process.env.EXPO_PUBLIC_LYTICS_COLLECT_STREAM,
    EXPO_PUBLIC_LYTICS_ID_FIELD: process.env.EXPO_PUBLIC_LYTICS_ID_FIELD,
    EXPO_PUBLIC_LYTICS_JOIN_EVENT: process.env.EXPO_PUBLIC_LYTICS_JOIN_EVENT,
    EXPO_PUBLIC_LYTICS_LEAVE_EVENT: process.env.EXPO_PUBLIC_LYTICS_LEAVE_EVENT,
  };
}

const REQUIRED = [
  'EXPO_PUBLIC_CONTENTSTACK_API_KEY',
  'EXPO_PUBLIC_CONTENTSTACK_DELIVERY_TOKEN',
  'EXPO_PUBLIC_CONTENTSTACK_ENVIRONMENT',
  'EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID',
  'EXPO_PUBLIC_LYTICS_ACCOUNT_ID',
  'EXPO_PUBLIC_LYTICS_JOIN_EVENT',
] as const;

export type ConfigResult = { ok: true; config: AppConfig } | { ok: false; errors: string[] };

function parseEventJson(name: string, value: string, errors: string[]) {
  try {
    const parsed = JSON.parse(value);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      errors.push(`${name} must be a JSON object, for example {"rewards_member":"true"}`);
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    errors.push(`${name} is not valid JSON`);
    return null;
  }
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

  if (errors.length > 0 || !joinEvent) return { ok: false, errors };

  return {
    ok: true,
    config: {
      stackApiKey: env.EXPO_PUBLIC_CONTENTSTACK_API_KEY!.trim(),
      deliveryToken: env.EXPO_PUBLIC_CONTENTSTACK_DELIVERY_TOKEN!.trim(),
      environment: env.EXPO_PUBLIC_CONTENTSTACK_ENVIRONMENT!.trim(),
      deliveryApiHost: env.EXPO_PUBLIC_CONTENTSTACK_DELIVERY_API_HOST?.trim() || 'cdn.contentstack.io',
      personalizeProjectUid: env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID!.trim(),
      personalizeEdgeApiUrl: trimSlash(
        env.EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL?.trim() ||
          'https://personalize-edge.contentstack.com',
      ),
      lyticsAccountId: env.EXPO_PUBLIC_LYTICS_ACCOUNT_ID!.trim(),
      lyticsApiUrl: trimSlash(env.EXPO_PUBLIC_LYTICS_API_URL?.trim() || 'https://api.lytics.io'),
      lyticsCollectStream: env.EXPO_PUBLIC_LYTICS_COLLECT_STREAM?.trim() || 'default',
      lyticsIdField: env.EXPO_PUBLIC_LYTICS_ID_FIELD?.trim() || 'email',
      joinEvent,
      leaveEvent,
    },
  };
}
