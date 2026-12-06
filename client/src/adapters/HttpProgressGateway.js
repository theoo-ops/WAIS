import { GatewayError } from '../ports/ProgressGateway.js';

const TIMEOUT_MS = 8000;

/**
 * ProgressGateway over the WAIS HTTP API.
 * @param {{ baseUrl: string, fetch?: typeof fetch, sendBeacon?: (url: string, data?: BodyInit) => boolean }} options
 * @returns {import('../ports/ProgressGateway.js').ProgressGateway}
 */
export function createHttpProgressGateway({ baseUrl, fetch: doFetch = globalThis.fetch?.bind(globalThis), sendBeacon }) {
  const root = `${baseUrl.replace(/\/+$/, '')}/api`;
  const beacon = sendBeacon ?? (typeof navigator !== 'undefined' && navigator.sendBeacon ? navigator.sendBeacon.bind(navigator) : null);
  const playerPath = (id) => `/players/${encodeURIComponent(id)}`;

  async function call(method, path, body, token) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let res;
    try {
      res = await doFetch(`${root}${path}`, {
        method,
        headers: {
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      throw new GatewayError('network', err?.name === 'AbortError' ? 'The server took too long to answer' : 'Cannot reach the server');
    } finally {
      clearTimeout(timer);
    }
    if (res.status === 204) return undefined;
    const data = await res.json().catch(() => null);
    if (res.ok) return data;
    const e = data?.error ?? {};
    throw new GatewayError(res.status >= 500 ? 'server' : 'rejected', e.message ?? `HTTP ${res.status}`, { status: res.status, code: e.code ?? null, details: e.details ?? null });
  }

  return {
    createPlayer: ({ name, avatar }) => call('POST', '/players', { name, avatar }),
    importLegacySave: (save) => call('POST', '/players/import', { save }),
    startSession: (key) => call('POST', `${playerPath(key.id)}/session`, undefined, key.token),
    getProgress: async (key) => (await call('GET', `${playerPath(key.id)}/progress`, undefined, key.token)).progress,
    submitResult: (key, place, input) => call('POST', `${playerPath(key.id)}/results/${encodeURIComponent(place)}`, input, key.token),
    dismissBrokeEvent: async (key) => (await call('POST', `${playerPath(key.id)}/broke-seen`, undefined, key.token)).progress,
    getFinalStats: async (key) => (await call('GET', `${playerPath(key.id)}/final-stats`, undefined, key.token)).finalStats,
    markSeen(key) {
      const url = `${root}${playerPath(key.id)}/seen`;
      // A beacon cannot set headers, so the token rides in the body (text/plain JSON; the API parses it).
      const body = JSON.stringify({ token: key.token ?? undefined });
      try {
        if (beacon && beacon(url, body)) return;
        doFetch(url, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body }).catch(() => {});
      } catch { /* closing page: nothing to do */ }
    },
    // The server copy stays, but without the token (now gone from this device) nobody can reach it.
    forgetPlayer() {},
  };
}
