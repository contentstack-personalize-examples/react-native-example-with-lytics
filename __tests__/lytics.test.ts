import {
  collectUrl,
  encodeEventForm,
  eventBody,
  getMembership,
  parseMembership,
  profileUrl,
  sendLyticsEvent,
} from '../src/lib/lytics';

const config = {
  lyticsApiUrl: 'https://staging.lytics.io',
  lyticsAccountId: 'acct',
  lyticsCollectStream: 'default',
  lyticsIdField: 'email',
};

const response = (status: number, body: unknown = {}, headers: Record<string, string> = {}) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    headers: new Headers(headers),
  }) as Response;

describe('Lytics URLs', () => {
  it('builds the collect URL', () => {
    expect(collectUrl(config)).toBe('https://staging.lytics.io/c/acct/default');
  });

  it('builds the profile URL with the ID encoded', () => {
    expect(profileUrl(config, 'a+b@x.example')).toBe(
      'https://staging.lytics.io/api/me/acct/email/a%2Bb%40x.example?segments=true',
    );
  });
});

describe('eventBody', () => {
  it('adds the identity field, which overrides the payload', () => {
    expect(eventBody(config, 'me@x.example', { demo_join: 'true', email: 'other' })).toEqual({
      demo_join: 'true',
      email: 'me@x.example',
    });
  });
});

describe('encodeEventForm', () => {
  it('encodes strings as is, other values as JSON, and skips null and undefined', () => {
    expect(encodeEventForm({ a: 'x y', n: 3, b: true, o: { k: 1 }, z: null, u: undefined })).toBe(
      'a=x+y&n=3&b=true&o=%7B%22k%22%3A1%7D',
    );
  });
});

describe('sendLyticsEvent', () => {
  it('posts a form-encoded event to the collect endpoint, so browsers skip the CORS preflight', async () => {
    const fetchMock = jest.fn().mockResolvedValue(response(202));
    await sendLyticsEvent(config, 'me@x.example', { demo_join: 'true' }, fetchMock);
    expect(fetchMock).toHaveBeenCalledWith('https://staging.lytics.io/c/acct/default', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'demo_join=true&email=me%40x.example',
    });
  });

  it('throws when Lytics drops the event with a success status', async () => {
    const fetchMock = jest
      .fn()
      .mockResolvedValue(response(204, {}, { 'x-error-message': 'Blocked User Agent' }));
    await expect(sendLyticsEvent(config, 'x', {}, fetchMock)).rejects.toThrow(
      'Lytics dropped the event: Blocked User Agent',
    );
  });

  it('throws on an error status', async () => {
    const fetchMock = jest.fn().mockResolvedValue(response(400));
    await expect(sendLyticsEvent(config, 'x', {}, fetchMock)).rejects.toThrow(
      'Lytics collect returned HTTP 400',
    );
  });
});

describe('parseMembership', () => {
  it('reports an unknown profile', () => {
    expect(parseMembership({ data: { segments: ['not_found', 'all'] } })).toEqual({
      found: false,
      segments: [],
    });
  });

  it('lists segments without the built-in ones', () => {
    expect(parseMembership({ data: { segments: ['all', 'test', 'known_users'] } })).toEqual({
      found: true,
      segments: ['test', 'known_users'],
    });
  });

  it('tolerates an unexpected body', () => {
    expect(parseMembership(null)).toEqual({ found: true, segments: [] });
  });
});

describe('getMembership', () => {
  it('fetches and parses the profile', async () => {
    const fetchMock = jest.fn().mockResolvedValue(response(200, { data: { segments: ['all', 'test'] } }));
    await expect(getMembership(config, 'me@x.example', fetchMock)).resolves.toEqual({
      found: true,
      segments: ['test'],
    });
  });
});
