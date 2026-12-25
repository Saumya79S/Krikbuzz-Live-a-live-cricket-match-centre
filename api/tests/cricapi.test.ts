import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { QuotaGuard } from '../src/services/quota';
import { pollLiveMatches, quota, quotaSnapshot, toSummary, liveMatches } from '../src/services/cricapi';
import { config } from '../src/config';

function fakeFetch(body: unknown, ok = true): typeof fetch {
  return vi.fn(async () => ({ ok, status: ok ? 200 : 500, json: async () => body })) as unknown as typeof fetch;
}

describe('quota guard', () => {
  it('stops 5 requests before the daily hard limit', () => {
    const guard = new QuotaGuard(100, 5);
    let allowed = 0;
    for (let i = 0; i < 120; i += 1) if (guard.reserve()) allowed += 1;
    expect(allowed).toBe(95);

    const snapshot = guard.snapshot();
    expect(snapshot.used).toBe(95);
    expect(snapshot.fallbackActive).toBe(true);
    expect(snapshot.mode).toBe('simulator_fallback');
  });

  it('reports remaining requests and accepts a smaller limit', () => {
    const guard = new QuotaGuard(10, 2);
    expect(guard.reserve()).toBe(true);
    expect(guard.snapshot().remaining).toBe(9);
    guard.reset();
    expect(guard.snapshot().remaining).toBe(10);
  });
});

describe('CricAPI live feed with auto-fallback', () => {
  const key = config.cricapiKey;

  beforeEach(() => {
    quota.reset();
    process.env.CRICAPI_KEY = '';
  });

  afterEach(() => {
    config.cricapiKey = key;
    quota.reset();
  });

  it('uses the simulator when no key is configured', async () => {
    config.cricapiKey = '';
    const matches = await pollLiveMatches(fakeFetch({ status: 'success', data: [] }));
    expect(matches).toEqual([]);
    expect(quotaSnapshot().fallbackActive).toBe(true);
    expect(quotaSnapshot().mode).toBe('simulator_fallback');
    expect(liveMatches()).toEqual([]);
  });

  it('falls back on a provider failure and never throws', async () => {
    config.cricapiKey = 'test-key';
    const matches = await pollLiveMatches(fakeFetch({ status: 'failure', reason: 'Invalid key' }));
    expect(matches).toEqual([]);
    expect(quotaSnapshot().fallbackActive).toBe(true);
    expect(quotaSnapshot().lastError).toContain('failure');
  });

  it('falls back when the HTTP request fails', async () => {
    config.cricapiKey = 'test-key';
    const matches = await pollLiveMatches(fakeFetch({}, false));
    expect(matches).toEqual([]);
    expect(quotaSnapshot().lastError).toContain('HTTP 500');
  });

  it('encodes the provider key as a single URL query parameter', async () => {
    const key = 'key with&reserved=/characters';
    config.cricapiKey = key;
    let requestUrl = '';
    const fetchImpl = vi.fn(async (input: string) => {
      requestUrl = input;
      return { ok: true, status: 200, json: async () => ({ status: 'success', data: [] }) };
    }) as unknown as typeof fetch;

    await pollLiveMatches(fetchImpl);

    expect(new URL(requestUrl).searchParams.get('apikey')).toBe(key);
    expect(new URL(requestUrl).searchParams.get('offset')).toBe('0');
  });

  it('reports a stable fallback reason when the fetch rejects with a non-Error value', async () => {
    config.cricapiKey = 'test-key';
    const fetchImpl = vi.fn(async () => {
      throw null;
    }) as unknown as typeof fetch;

    expect(await pollLiveMatches(fetchImpl)).toEqual([]);
    expect(quotaSnapshot().lastError).toBe('Unknown error');
    expect(quotaSnapshot().reason).toBe('CricAPI error: Unknown error');
  });

  it('aborts timed-out polls and preserves simulator fallback', async () => {
    config.cricapiKey = 'test-key';
    const timeoutMs = config.cricapiTimeoutMs;
    config.cricapiTimeoutMs = 100;
    let signal: AbortSignal | undefined;
    const fetchImpl = vi.fn(
      (_input: string, init?: { signal?: AbortSignal }) =>
        new Promise<never>((_resolve, reject) => {
          signal = init?.signal;
          signal?.addEventListener('abort', () => reject(new Error('request aborted')), { once: true });
        }),
    ) as unknown as typeof fetch;

    vi.useFakeTimers();
    try {
      const request = pollLiveMatches(fetchImpl);
      await vi.advanceTimersByTimeAsync(timeoutMs);

      expect(await request).toEqual([]);
      expect(signal?.aborted).toBe(true);
      expect(quotaSnapshot().mode).toBe('simulator_fallback');
      expect(quotaSnapshot().lastError).toContain('request aborted');
    } finally {
      config.cricapiTimeoutMs = timeoutMs;
      vi.useRealTimers();
    }
  });

  it('caches live matches and switches back to live mode on success', async () => {
    config.cricapiKey = 'test-key';
    const body = {
      status: 'success',
      data: [
        {
          id: 'abc123',
          name: 'India vs Australia',
          matchType: 't20',
          venue: 'Wankhede Stadium',
          matchStarted: true,
          matchEnded: false,
          teams: ['India', 'Australia'],
          teamInfo: [
            { name: 'India', shortname: 'IND' },
            { name: 'Australia', shortname: 'AUS' },
          ],
          score: [
            { r: 142, w: 3, o: 15.4, inning: 'Australia Inning 1' },
            { r: 0, w: 0, o: 0, inning: 'India Inning 1' },
          ],
        },
      ],
    };
    const matches = await pollLiveMatches(fakeFetch(body));
    expect(matches).toHaveLength(1);
    expect(matches[0].id).toBe('cricapi-abc123');
    expect(matches[0].source).toBe('cricapi');
    expect(quotaSnapshot().mode).toBe('live_api');
    expect(quotaSnapshot().used).toBe(1);
    expect(liveMatches()).toHaveLength(1);
  });

  it('keeps the last good match snapshot when a later poll fails', async () => {
    config.cricapiKey = 'test-key';
    const initial = await pollLiveMatches(
      fakeFetch({
        status: 'success',
        data: [{ id: 'cached', name: 'India vs Australia', teams: ['India', 'Australia'] }],
      }),
    );

    const fallback = await pollLiveMatches(fakeFetch({ status: 'failure' }));

    expect(initial.map((match) => match.id)).toEqual(['cricapi-cached']);
    expect(fallback).toEqual(initial);
    expect(liveMatches()).toEqual(initial);
    expect(quotaSnapshot().mode).toBe('simulator_fallback');
  });

  it('keeps live matches ahead of completed matches when applying the feed cap', async () => {
    config.cricapiKey = 'test-key';
    const data = [
      ...Array.from({ length: 31 }, (_, index) => ({
        id: `ended-${index}`,
        matchStarted: true,
        matchEnded: true,
      })),
      { id: 'live-priority', matchStarted: true, matchEnded: false },
    ];

    const matches = await pollLiveMatches(fakeFetch({ status: 'success', data }));

    expect(matches).toHaveLength(30);
    expect(matches[0]).toMatchObject({ id: 'cricapi-live-priority', state: 'live' });
    expect(matches.some((match) => match.state === 'live')).toBe(true);
    expect(matches.every((match, index) => index === 0 || match.state === 'ended')).toBe(true);
  });

  it('skips malformed match records without dropping valid results', async () => {
    config.cricapiKey = 'test-key';
    const matches = await pollLiveMatches(
      fakeFetch({
        status: 'success',
        data: [
          null,
          { id: 'bad-teams', teams: 'India vs Australia' },
          { id: 'bad-team-info', teamInfo: [{ name: 42 }] },
          { id: 'bad-score', score: [{ r: '142' }] },
          { id: 'infinite-score', score: [{ r: Number.POSITIVE_INFINITY }] },
          { id: 'invalid-wickets', score: [{ r: 42, w: 11 }] },
          { id: 'valid', teams: ['India', 'Australia'] },
        ],
      }),
    );

    expect(matches.map((match) => match.id)).toEqual(['cricapi-valid']);
    expect(quotaSnapshot().mode).toBe('live_api');
    expect(quotaSnapshot().lastError).toBeNull();
  });

  it('maps a raw record to a summary', () => {
    const summary = toSummary({
      id: 'm1',
      name: 'A vs B',
      matchType: 'odi',
      teams: ['A', 'B'],
      score: [{ r: 10, w: 1, o: 2.3 }],
      matchStarted: true,
    });
    expect(summary?.score).toBe('10/1');
    expect(summary?.overs).toBe('2.3');
    expect(summary?.format).toBe('ODI');
  });

  it('drops records without ids and defaults partial provider records safely', () => {
    expect(toSummary({ name: 'Missing id' })).toBeNull();

    expect(toSummary({ id: 'partial' })).toMatchObject({
      id: 'cricapi-partial',
      name: 'Team A vs Team B',
      state: 'live',
      score: '—',
      overs: '0.0',
    });
  });
});
