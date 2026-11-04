import { parseConfig } from '../src/lib/config';

const base = {
  EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID: 'proj',
  EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EXPERIENCE_SHORT_UID: 'E',
  EXPO_PUBLIC_LYTICS_ACCOUNT_ID: 'acct',
  EXPO_PUBLIC_LYTICS_JOIN_EVENT: '{"rewards_member":"true"}',
};

describe('parseConfig', () => {
  it('applies defaults for optional values', () => {
    const result = parseConfig(base);
    expect(result).toEqual({
      ok: true,
      config: {
        personalizeProjectUid: 'proj',
        personalizeEdgeApiUrl: 'https://personalize-edge.contentstack.com',
        experienceShortUid: 'E',
        lyticsAccountId: 'acct',
        lyticsApiUrl: 'https://api.lytics.io',
        lyticsCollectStream: 'default',
        lyticsIdField: 'email',
        joinEvent: { rewards_member: 'true' },
        leaveEvent: null,
      },
    });
  });

  it('strips trailing slashes from URLs and parses the leave event', () => {
    const result = parseConfig({
      ...base,
      EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EDGE_API_URL: 'https://edge.example.com/',
      EXPO_PUBLIC_LYTICS_API_URL: 'https://lytics.example.com//',
      EXPO_PUBLIC_LYTICS_LEAVE_EVENT: '{"rewards_member":"false"}',
    });
    expect(result.ok && result.config.personalizeEdgeApiUrl).toBe('https://edge.example.com');
    expect(result.ok && result.config.lyticsApiUrl).toBe('https://lytics.example.com');
    expect(result.ok && result.config.leaveEvent).toEqual({ rewards_member: 'false' });
  });

  it('lists every missing required variable', () => {
    const result = parseConfig({});
    expect(result.ok).toBe(false);
    expect(!result.ok && result.errors).toEqual([
      'EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_PROJECT_UID is not set',
      'EXPO_PUBLIC_CONTENTSTACK_PERSONALIZE_EXPERIENCE_SHORT_UID is not set',
      'EXPO_PUBLIC_LYTICS_ACCOUNT_ID is not set',
      'EXPO_PUBLIC_LYTICS_JOIN_EVENT is not set',
    ]);
  });

  it('rejects an event that is not a JSON object', () => {
    expect(parseConfig({ ...base, EXPO_PUBLIC_LYTICS_JOIN_EVENT: 'nope' })).toEqual({
      ok: false,
      errors: ['EXPO_PUBLIC_LYTICS_JOIN_EVENT is not valid JSON'],
    });
    expect(parseConfig({ ...base, EXPO_PUBLIC_LYTICS_JOIN_EVENT: '[1]' }).ok).toBe(false);
  });

});
