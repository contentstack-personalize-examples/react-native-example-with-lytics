/**
 * Polls until the experience's active variant differs from the starting one, and measures
 * the time from the Lytics event to the change.
 *
 * Targeting applies from the second manifest onward: the first manifest after an event
 * triggers the edge's Lytics refresh, and a later one reads the result. Polling covers that.
 */
export type WatchOptions<T> = {
  /** Fetches the current variant (and anything else to show on each poll). */
  poll: () => Promise<T>;
  variantOf: (result: T) => string | null;
  /** The variant shown before the event. */
  from: string | null;
  /** When the event was sent, from `now()`. */
  startedAt: number;
  intervalMs: number;
  timeoutMs: number;
  onPoll?: (result: T, elapsedMs: number) => void;
  /** Return true to stop early (for example, the user pressed Reset). */
  isCancelled?: () => boolean;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

export type WatchOutcome<T> =
  | { status: 'changed'; elapsedMs: number; result: T; polls: number }
  | { status: 'timeout'; elapsedMs: number; polls: number }
  | { status: 'cancelled'; polls: number };

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function watchForVariantChange<T>(options: WatchOptions<T>): Promise<WatchOutcome<T>> {
  const now = options.now ?? Date.now;
  const sleep = options.sleep ?? defaultSleep;
  let polls = 0;

  for (;;) {
    if (options.isCancelled?.()) return { status: 'cancelled', polls };

    let result: T | undefined;
    try {
      result = await options.poll();
    } catch {
      // A failed poll (a network blip on a phone) doesn't end the demo; the next poll retries.
      result = undefined;
    }
    polls += 1;
    const elapsedMs = now() - options.startedAt;

    if (options.isCancelled?.()) return { status: 'cancelled', polls };

    if (result !== undefined) {
      options.onPoll?.(result, elapsedMs);
      if (options.variantOf(result) !== options.from) {
        return { status: 'changed', elapsedMs, result, polls };
      }
    }

    if (elapsedMs >= options.timeoutMs) return { status: 'timeout', elapsedMs, polls };
    await sleep(options.intervalMs);
  }
}

export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} s`;
}
