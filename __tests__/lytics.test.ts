import {
  collectUrl,
  encodeEventForm,
  eventBody,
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

});

describe('eventBody', () => {
  it('adds the identity field, which overrides the payload', () => {
    expect(eventBody(config, 'me@x.example', { rewards_member: 'true', email: 'other' })).toEqual({
      rewards_member: 'true',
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
    await sendLyticsEvent(config, 'me@x.example', { rewards_member: 'true' }, fetchMock);
    expect(fetchMock).toHaveBeenCalledWith('https://staging.lytics.io/c/acct/default', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'rewards_member=true&email=me%40x.example',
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
