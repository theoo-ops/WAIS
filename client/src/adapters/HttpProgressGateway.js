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

  async function call(method, path, body) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let res;
    try {
      res = await doFetch(`${root}${path}`, {
        method,
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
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
    startSession: (id) => call('POST', `${playerPath(id)}/session`),
    getProgress: async (id) => (await call('GET', `${playerPath(id)}/progress`)).progress,
    submitResult: (id, place, input) => call('POST', `${playerPath(id)}/results/${encodeURIComponent(place)}`, input),
    dismissBrokeEvent: async (id) => (await call('POST', `${playerPath(id)}/broke-seen`)).progress,
    getFinalStats: async (id) => (await call('GET', `${playerPath(id)}/final-stats`)).finalStats,
    markSeen(id) {
      const url = `${root}${playerPath(id)}/seen`;
      try {
        if (beacon && beacon(url)) return;
        doFetch(url, { method: 'POST', keepalive: true }).catch(() => {});
      } catch { /* closing page: nothing to do */ }
    },
  };
}
