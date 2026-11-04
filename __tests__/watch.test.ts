import { formatSeconds, watchForVariantChange } from '../src/lib/watch';

/** A fake clock: each sleep advances time by the slept amount. */
function fakeClock(start = 1000) {
  let t = start;
  return {
    now: () => t,
    sleep: async (ms: number) => {
      t += ms;
    },
    advance: (ms: number) => {
      t += ms;
    },
  };
}

describe('watchForVariantChange', () => {
  it('stops at the first poll whose variant differs, and reports the elapsed time', async () => {
    const clock = fakeClock();
    const variants: (string | null)[] = [null, null, '0'];
    const seen: number[] = [];
    const outcome = await watchForVariantChange({
      poll: async () => variants.shift() ?? null,
      variantOf: (v) => v,
      from: null,
      startedAt: clock.now(),
      intervalMs: 1500,
      timeoutMs: 60000,
      onPoll: (_v, elapsed) => seen.push(elapsed),
      now: clock.now,
      sleep: clock.sleep,
    });
    expect(outcome).toEqual({ status: 'changed', elapsedMs: 3000, result: '0', polls: 3 });
    expect(seen).toEqual([0, 1500, 3000]);
  });

  it('detects a change back to the default variant', async () => {
    const clock = fakeClock();
    const outcome = await watchForVariantChange({
      poll: async () => null,
      variantOf: (v) => v,
      from: '0',
      startedAt: clock.now(),
      intervalMs: 1000,
      timeoutMs: 10000,
      now: clock.now,
      sleep: clock.sleep,
    });
    expect(outcome.status).toBe('changed');
  });

  it('times out when the variant never changes', async () => {
    const clock = fakeClock();
    const outcome = await watchForVariantChange({
      poll: async () => null,
      variantOf: (v) => v,
      from: null,
      startedAt: clock.now(),
      intervalMs: 2000,
      timeoutMs: 5000,
      now: clock.now,
      sleep: clock.sleep,
    });
    expect(outcome).toEqual({ status: 'timeout', elapsedMs: 6000, polls: 4 });
  });

  it('keeps polling after a failed poll', async () => {
    const clock = fakeClock();
    const poll = jest
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce('0');
    const outcome = await watchForVariantChange({
      poll,
      variantOf: (v: string | null) => v,
      from: null,
      startedAt: clock.now(),
      intervalMs: 1000,
      timeoutMs: 10000,
      now: clock.now,
      sleep: clock.sleep,
    });
    expect(outcome).toEqual({ status: 'changed', elapsedMs: 1000, result: '0', polls: 2 });
  });

  it('stops when cancelled', async () => {
    const clock = fakeClock();
    let cancelled = false;
    const outcome = await watchForVariantChange({
      poll: async () => {
        cancelled = true;
        return null;
      },
      variantOf: (v) => v,
      from: null,
      startedAt: clock.now(),
      intervalMs: 1000,
      timeoutMs: 10000,
      isCancelled: () => cancelled,
      now: clock.now,
      sleep: clock.sleep,
    });
    expect(outcome).toEqual({ status: 'cancelled', polls: 1 });
  });
});

describe('formatSeconds', () => {
  it('formats milliseconds as seconds with one decimal', () => {
    expect(formatSeconds(4321)).toBe('4.3 s');
  });
});
