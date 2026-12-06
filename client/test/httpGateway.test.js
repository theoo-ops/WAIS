import { describe, expect, it, vi } from 'vitest';
import { createHttpProgressGateway } from '../src/adapters/HttpProgressGateway.js';

const json = (status, body) => ({ status, ok: status >= 200 && status < 300, json: async () => body });

describe('HttpProgressGateway', () => {
  it('calls the API with JSON and unwraps responses', async () => {
    const fetch = vi.fn(async () => json(200, { facts: { stars: 3 }, progress: { xp: 40 } }));
    const gw = createHttpProgressGateway({ baseUrl: 'http://api.test/', fetch });
    expect(await gw.submitResult({ id: 'p 1', token: 'secret' }, 'grocery', { caught: {}, wants: [] })).toEqual({ facts: { stars: 3 }, progress: { xp: 40 } });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('http://api.test/api/players/p%201/results/grocery');
    expect(init).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer secret' }, body: '{"caught":{},"wants":[]}' });
  });
  it('classifies failures: network, server, rejected', async () => {
    const down = createHttpProgressGateway({ baseUrl: 'http://x', fetch: async () => { throw new TypeError('Failed to fetch'); } });
    await expect(down.getProgress({ id: 'p', token: 't' })).rejects.toMatchObject({ kind: 'network', retryable: true });
    const boom = createHttpProgressGateway({ baseUrl: 'http://x', fetch: async () => json(503, null) });
    await expect(boom.getProgress({ id: 'p', token: 't' })).rejects.toMatchObject({ kind: 'server', status: 503, retryable: true });
    const no = createHttpProgressGateway({ baseUrl: 'http://x', fetch: async () => json(409, { error: { code: 'PLACE_LOCKED', message: 'bank is not unlocked yet' } }) });
    await expect(no.submitResult({ id: 'p', token: 't' }, 'bank', {})).rejects.toMatchObject({ kind: 'rejected', status: 409, code: 'PLACE_LOCKED', retryable: false });
  });
  it('sends no Authorization header without a token (create, import)', async () => {
    const fetch = vi.fn(async () => json(201, { player: { id: 'p' }, progress: {}, token: 't' }));
    await createHttpProgressGateway({ baseUrl: 'http://x', fetch }).createPlayer({ name: 'Ana', avatar: 'girl' });
    expect(fetch.mock.calls[0][1].headers).toEqual({ 'Content-Type': 'application/json' });
  });
  it('markSeen uses sendBeacon with the token in the body, falling back to a keepalive fetch', () => {
    const beacon = vi.fn(() => true);
    const fetch = vi.fn(async () => json(204));
    const key = { id: 'p1', token: 'secret' };
    createHttpProgressGateway({ baseUrl: 'http://x', fetch, sendBeacon: beacon }).markSeen(key);
    expect(beacon).toHaveBeenCalledWith('http://x/api/players/p1/seen', '{"token":"secret"}');
    expect(fetch).not.toHaveBeenCalled();
    createHttpProgressGateway({ baseUrl: 'http://x', fetch, sendBeacon: () => false }).markSeen(key);
    expect(fetch).toHaveBeenCalledWith('http://x/api/players/p1/seen', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: '{"token":"secret"}' });
  });
});
