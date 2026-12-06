/*
 * The game store: the one place the client keeps `game` (the progress DTO) and talks to the ProgressGateway.
 * Created by a factory that receives the gateway, so it never knows whether that is the API or localStorage.
 *
 * How it keeps progress safe:
 *   - Every change is applied at once with @wais/core's rules (the Result screen shows instantly, as before),
 *     cached in localStorage, and queued in an outbox that is also cached.
 *   - The outbox is sent in order. A network or server failure keeps it (status "offline") and retries with
 *     backoff, on the browser's `online` event and on the next visit, so a refresh or a dead network loses nothing.
 *   - When the outbox is empty the server's answer replaces the local copy: the server is authoritative.
 *   - If the server refuses something (4xx), that one item is dropped and the store reloads the server's state.
 *     If the server no longer knows the player (404), or this device lost its token (401), the local game is
 *     imported as a new player.
 *   - The player's secret token (from create, import, or the first session of an older player) is cached with
 *     the player id and sent with every request; the id alone opens nothing on the server.
 *   - Shared computers: New game and "Not you?" forget the cached player, token and outbox at once.
 */
import { AWAY_MS } from '@wais/core';
import { BLANK, finish, migrate } from '../game/outcomes.js';

export const CACHE_KEY = 'wais-client-v1';
export const LEGACY_KEY = 'wais-save-v1';
export const LEGACY_DONE_KEY = 'wais-legacy-handled-v1';
const RETRY_DELAYS = [1000, 2000, 5000, 10000, 30000];

const awayLongEnough = (game, now) => Boolean(game.player?.name && game.lastPlayed && now - game.lastPlayed >= AWAY_MS);

/**
 * @param {{ gateway: import('../ports/ProgressGateway.js').ProgressGateway, storage?: Storage, now?: () => number,
 *           setTimer?: typeof setTimeout, clearTimer?: typeof clearTimeout, log?: Pick<Console, 'warn'|'error'> }} deps
 */
export function createGameStore({ gateway, storage = globalThis.localStorage, now = () => Date.now(), setTimer = setTimeout, clearTimer = clearTimeout, log = console }) {
  const read = (key) => {
    try { return JSON.parse(storage.getItem(key)); } catch { return null; }
  };
  const write = (key, value) => {
    try { storage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value)); } catch { /* storage full or blocked: the in-memory game still works */ }
  };

  const cached = read(CACHE_KEY);
  let outbox = Array.isArray(cached?.outbox) ? cached.outbox : [];
  let token = typeof cached?.token === 'string' ? cached.token : null; // never in `state`: the UI has no use for it
  let serverGame = null; // the last progress the gateway answered with
  let flushing = false;
  let retryTimer = null;
  let attempt = 0;
  let epoch = 0; // bumped by New game, so answers for an abandoned player are ignored
  let welcomeHandled = false;
  let needsResync = false;
  const listeners = new Set();

  const legacySave = cached ? null : detectLegacy();
  const initialGame = cached?.game ? { ...BLANK, ...cached.game } : BLANK;

  let state = {
    game: initialGame,
    playerId: cached?.playerId ?? null,
    // decided once, from the save as it was loaded (the session answer may refine it before the map shows)
    welcomeBack: awayLongEnough(initialGame, now()),
    sync: { status: outbox.length ? 'offline' : 'idle', message: null },
    pending: outbox.length,
    legacy: legacySave ? { name: legacySave.player.name, avatar: legacySave.player.avatar } : null,
  };

  function detectLegacy() {
    if (read(LEGACY_DONE_KEY)) return null;
    const save = read(LEGACY_KEY);
    return save && typeof save === 'object' && typeof save.player?.name === 'string' && save.player.name.trim() ? save : null;
  }

  function set(patch) {
    state = { ...state, ...patch, pending: outbox.length };
    // Like the old save: nothing is written until the player has a name (New game alone keeps the old save).
    if (state.game.player?.name) write(CACHE_KEY, { playerId: state.playerId, token, game: state.game, outbox });
    listeners.forEach((l) => l());
  }

  const setSync = (status, message = null) => set({ sync: { status, message } });
  const playerKey = () => ({ id: state.playerId, token });
  const lostPlayer = (err) => err?.kind === 'rejected' && (err.status === 404 || err.status === 401);

  function enqueue(item) {
    outbox = [...outbox, item];
    set({});
    flush();
  }

  /* ---------- talking to the gateway ---------- */

  function send(item) {
    switch (item.type) {
      case 'create': return gateway.createPlayer({ name: item.name, avatar: item.avatar });
      case 'import': return gateway.importLegacySave(item.save);
      case 'result': return gateway.submitResult(playerKey(), item.place, item.input);
      case 'brokeSeen': return gateway.dismissBrokeEvent(playerKey());
      default: return Promise.resolve(null);
    }
  }

  function received(item, res) {
    if (item.type === 'create' || item.type === 'import') {
      state = { ...state, playerId: res.player.id };
      token = res.token ?? null;
      serverGame = res.progress;
    } else if (item.type === 'result') {
      serverGame = res.progress;
    } else if (item.type === 'brokeSeen') {
      serverGame = res;
    }
  }

  /** The server is authoritative, but only once nothing local is still waiting to be sent. */
  function adoptServerGame() {
    if (!outbox.length && serverGame) set({ game: serverGame });
  }

  function scheduleRetry() {
    clearTimer(retryTimer);
    const delay = RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)];
    attempt += 1;
    retryTimer = setTimer(() => { retryTimer = null; flush(); }, delay);
  }

  async function flush() {
    if (flushing) return;
    flushing = true;
    clearTimer(retryTimer);
    retryTimer = null;
    const mine = epoch;
    try {
      if (outbox.length) setSync('saving');
      while (outbox.length) {
        const item = outbox[0];
        const needsPlayer = item.type !== 'create' && item.type !== 'import';
        if (needsPlayer && !state.playerId) { // its player was never created: nothing to attach it to
          outbox = outbox.slice(1);
          continue;
        }
        let res;
        try {
          res = await send(item);
        } catch (err) {
          if (mine !== epoch) return;
          if (err?.kind !== 'rejected') {
            setSync('offline', 'Offline. Saved on this device.');
            scheduleRetry();
            return;
          }
          if (needsPlayer && lostPlayer(err)) {
            // The server lost this player (e.g. a wiped database), or no longer takes this device's token. The
            // local game already holds every queued change, so import it as a new player instead of losing it.
            log.warn('[wais] the server will not take this player; importing the local game as a new player');
            outbox = [{ type: 'import', save: state.game }];
            state = { ...state, playerId: null };
            token = null;
            continue;
          }
          log.warn(`[wais] the server refused a ${item.type}: ${err.message}`);
          outbox = outbox.slice(1);
          if (!needsPlayer) { // the player itself could not be created or imported: start clean
            token = null;
            set({ game: BLANK, playerId: null });
            setSync('error', item.type === 'import' ? 'That old save could not be imported.' : 'Could not create your player.');
            continue;
          }
          needsResync = true;
          setSync('error', 'That result could not be saved. Showing your saved progress.');
          continue;
        }
        if (mine !== epoch) return;
        outbox = outbox.slice(1);
        attempt = 0;
        received(item, res);
        adoptServerGame();
        set({});
      }
      if (needsResync && state.playerId) {
        needsResync = false;
        try {
          serverGame = await gateway.getProgress(playerKey());
          if (mine !== epoch) return;
          adoptServerGame();
        } catch { /* keep what we have; the next sync will try again */ }
      }
      if (state.sync.status !== 'error') setSync(state.sync.status === 'idle' ? 'idle' : 'saved');
    } finally {
      flushing = false;
      if (mine !== epoch && outbox.length) flush(); // New game queued work while an old request was in flight
    }
  }

  /* ---------- actions ---------- */

  const api = {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getState: () => state,

    /** On load: send anything left from last time, then start a session (welcome back, fresh progress). */
    async init() {
      if (outbox.length) await flush();
      if (!state.playerId || outbox.length) return;
      const mine = epoch;
      try {
        const { progress, welcomeBack, token: claimed } = await gateway.startSession(playerKey());
        if (mine !== epoch) return;
        if (claimed) token = claimed; // a player saved before tokens gets one now
        serverGame = progress;
        if (!welcomeHandled) state = { ...state, welcomeBack };
        adoptServerGame();
        set({});
      } catch (err) {
        if (mine !== epoch) return;
        if (lostPlayer(err)) {
          outbox = [{ type: 'import', save: state.game }];
          state = { ...state, playerId: null };
          token = null;
          flush();
        } else if (err?.kind !== 'rejected') {
          setSync('offline', 'Offline. Saved on this device.');
        }
      }
    },

    /**
     * Start / Play again, and "Not you?" on the title screen: back to a blank game, and this device forgets the
     * previous player at once (its cached game, token and unsent results), so on a shared computer the next
     * person cannot open it with Continue.
     */
    newGame() {
      if (state.playerId) gateway.forgetPlayer(playerKey());
      try { storage.removeItem(CACHE_KEY); } catch { /* blocked storage: nothing was cached */ }
      token = null;
      epoch += 1;
      outbox = [];
      serverGame = null;
      needsResync = false;
      welcomeHandled = true;
      clearTimer(retryTimer);
      retryTimer = null;
      attempt = 0;
      set({ game: BLANK, playerId: null, welcomeBack: false, sync: { status: 'idle', message: null } });
    },

    /** Character confirmed: a new player on the gateway, and the game starts right away. */
    confirmCharacter({ name, avatar }) {
      set({ game: { ...BLANK, player: { name, avatar }, lastPlayed: now() } });
      enqueue({ type: 'create', name, avatar });
    },

    /**
     * A mini-game finished. Applies the core rules locally for the instant Result screen, queues the raw input
     * for the gateway, and returns the Result screen object (or null if the run could not be scored at all).
     */
    submit(place, run) {
      let out;
      try {
        out = finish(place, state.game, run);
      } catch (err) {
        log.error(`[wais] could not score ${place}: ${err.message}`);
        return null;
      }
      if (out.changed) {
        set({ game: { ...out.game, lastPlayed: now() } });
        enqueue({ type: 'result', place, input: out.input });
      }
      return out.result;
    },

    dismissBroke() {
      set({ game: { ...state.game, brokeSeen: true, brokeEvent: false, lastPlayed: now() } });
      enqueue({ type: 'brokeSeen' });
    },

    clearWelcome() {
      welcomeHandled = true;
      set({ welcomeBack: false });
    },

    /** pagehide: stamp the time locally and tell the server (sendBeacon). */
    markSeen() {
      if (!state.game.player?.name) return;
      set({ game: { ...state.game, lastPlayed: now() } });
      if (state.playerId) gateway.markSeen(playerKey());
    },

    /** The "We found your saved game" prompt: continue it (import) or start fresh. */
    importLegacy() {
      if (!legacySave) return;
      write(LEGACY_DONE_KEY, String(now()));
      epoch += 1;
      outbox = [];
      token = null;
      const game = migrate(legacySave);
      set({ game, playerId: null, legacy: null, welcomeBack: awayLongEnough(game, now()) });
      enqueue({ type: 'import', save: legacySave });
    },
    dismissLegacy() {
      write(LEGACY_DONE_KEY, String(now()));
      set({ legacy: null });
    },

    /** Try the outbox again now (the Retry button, the browser coming back online). */
    retry() {
      attempt = 0;
      if (!outbox.length && state.sync.status === 'offline') { setSync('idle'); api.init(); return; }
      flush();
    },
  };
  return api;
}
