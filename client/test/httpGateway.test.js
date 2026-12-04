import { describe, expect, it, vi } from 'vitest';
import { createHttpProgressGateway } from '../src/adapters/HttpProgressGateway.js';

const json = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });

describe('HttpProgressGateway', () => {
  it('calls the API with JSON and unwraps responses', async () => {
    const fetch = vi.fn(async () => json(200, { facts: { stars: 3 }, progress: { xp: 40 } }));
    const gw = createHttpProgressGateway({ baseUrl: 'http://api.test/', fetch });
    expect(await gw.submitResult('p 1', 'grocery', { caught: {}, wants: [] })).toEqual({ facts: { stars: 3 }, progress: { xp: 40 } });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('http://api.test/api/players/p%201/results/grocery');
    expect(init).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"caught":{},"wants":[]}' });
  });
  it('classifies failures: network, server, rejected', async () => {
    const down = createHttpProgressGateway({ baseUrl: 'http://x', fetch: async () => { throw new TypeError('Failed to fetch'); } });
    await expect(down.getProgress('p')).rejects.toMatchObject({ kind: 'network', retryable: true });
    const boom = createHttpProgressGateway({ baseUrl: 'http://x', fetch: async () => json(503, null) });
    await expect(boom.getProgress('p')).rejects.toMatchObject({ kind: 'server', status: 503, retryable: true });
    const no = createHttpProgressGateway({ baseUrl: 'http://x', fetch: async () => json(409, { error: { code: 'PLACE_LOCKED', message: 'bank is not unlocked yet' } }) });
    await expect(no.submitResult('p', 'bank', {})).rejects.toMatchObject({ kind: 'rejected', status: 409, code: 'PLACE_LOCKED', retryable: false });
  });
  it('markSeen uses sendBeacon, falling back to a keepalive fetch', () => {
    const beacon = vi.fn(() => true);
    const fetch = vi.fn(async () => json(204));
    createHttpProgressGateway({ baseUrl: 'http://x', fetch, sendBeacon: beacon }).markSeen('p1');
    expect(beacon).toHaveBeenCalledWith('http://x/api/players/p1/seen');
    expect(fetch).not.toHaveBeenCalled();
    createHttpProgressGateway({ baseUrl: 'http://x', fetch, sendBeacon: () => false }).markSeen('p1');
    expect(fetch).toHaveBeenCalledWith('http://x/api/players/p1/seen', { method: 'POST', keepalive: true });
  });
});
