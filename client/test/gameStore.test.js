import { describe, expect, it, vi } from 'vitest';
import { GatewayError } from '../src/ports/ProgressGateway.js';
import { CACHE_KEY, LEGACY_DONE_KEY, LEGACY_KEY, createGameStore } from '../src/store/createGameStore.js';
import { createLocalProgressGateway } from '../src/adapters/LocalProgressGateway.js';
import { memoryStorage } from './memoryStorage.js';

const ALL_NEEDS = { rice: 1, eggs: 2, soap: 3, busfare: 2 };
const groceryRun = { caught: ALL_NEEDS, wants: [], spent: 164, score: 80 };
const settle = () => new Promise((r) => setTimeout(r, 0));
const quiet = { warn: () => {}, error: () => {} };

/** A real local gateway (real rules) that can be switched offline. */
function flakyGateway(storage = memoryStorage(), now = () => Date.UTC(2026, 0, 1)) {
  const real = createLocalProgressGateway({ storage, clock: { now } });
  const gw = { online: true, calls: [] };
  for (const [k, fn] of Object.entries(real)) {
    gw[k] = async (...args) => {
      gw.calls.push(k);
      if (!gw.online) throw new GatewayError('network', 'Cannot reach the server');
      return fn(...args);
    };
  }
  gw.markSeen = vi.fn();
  return gw;
}

function makeStore({ gateway = flakyGateway(), storage = memoryStorage(), now = () => Date.UTC(2026, 0, 1) } = {}) {
  const timers = [];
  const store = createGameStore({ gateway, storage, now, log: quiet, setTimer: (fn) => { timers.push(fn); return timers.length; }, clearTimer: () => {} });
  return { store, gateway, storage, timers };
}

describe('game store', () => {
  it('scores instantly, then adopts the server progress', async () => {
    const { store } = makeStore();
    store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    const result = store.submit('grocery', groceryRun);
    expect(result).toMatchObject({ title: 'Task Completed!', stars: 3, xpGain: 40, wallet: 336, badge: 'Smart Shopper', unlocked: 'Home' });
    expect(store.getState().game).toMatchObject({ xp: 40, unlocked: ['grocery', 'home'] }); // before any answer
    await settle();
    expect(store.getState()).toMatchObject({ pending: 0, sync: { status: 'saved' } });
    expect(store.getState().playerId).toMatch(/[0-9a-f-]{36}/);
    expect(store.getState().game).toMatchObject({ xp: 40, wallet: 336, brokeEvent: false });
  });

  it('offline: nothing is lost; the outbox survives a refresh and syncs when back online', async () => {
    const storage = memoryStorage();
    const gateway = flakyGateway();
    gateway.online = false;
    const first = makeStore({ gateway, storage });
    first.store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    first.store.submit('grocery', groceryRun);
    await settle();
    expect(first.store.getState()).toMatchObject({ pending: 2, sync: { status: 'offline' }, playerId: null });
    expect(first.timers.length).toBeGreaterThan(0); // a retry is scheduled

    const second = makeStore({ gateway, storage }); // the page is refreshed while still offline
    expect(second.store.getState()).toMatchObject({ pending: 2, game: { xp: 40, player: { name: 'Ana' } } });
    gateway.online = true;
    await second.store.init();
    expect(second.store.getState()).toMatchObject({ pending: 0, game: { xp: 40, stars: { grocery: 3 } } });
    expect(JSON.parse(storage.getItem(CACHE_KEY)).outbox).toEqual([]);
  });

  it('a refused result is dropped and the server state wins', async () => {
    const { store, gateway } = makeStore();
    store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    await settle();
    const realSubmit = gateway.submitResult;
    gateway.submitResult = async () => { throw new GatewayError('rejected', 'nope', { status: 422, code: 'INVALID_INPUT' }); };
    store.submit('grocery', groceryRun);
    expect(store.getState().game.xp).toBe(40);
    await settle(); await settle();
    expect(store.getState()).toMatchObject({ pending: 0, sync: { status: 'error' }, game: { xp: 0, unlocked: ['grocery'] } });
    gateway.submitResult = realSubmit;
  });

  it('if the server lost the player (404), the local game is imported as a new player', async () => {
    const { store, gateway } = makeStore();
    store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    await settle();
    const lostId = store.getState().playerId;
    const realSubmit = gateway.submitResult;
    gateway.submitResult = async (key, ...rest) => (key.id === lostId ? Promise.reject(new GatewayError('rejected', 'Player not found', { status: 404, code: 'NOT_FOUND' })) : realSubmit(key, ...rest));
    store.submit('grocery', groceryRun);
    await settle(); await settle();
    const s = store.getState();
    expect(s.playerId).not.toBe(lostId);
    expect(s.game).toMatchObject({ xp: 40, stars: { grocery: 3 }, player: { name: 'Ana' } });
    expect(gateway.calls).toContain('importLegacySave');
  });

  it('the scam shop saves nothing and sends nothing', async () => {
    const { store, gateway } = makeStore();
    store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    await settle();
    const before = gateway.calls.length;
    const r = store.submit('mall', { shop: 'A' });
    expect(r).toBeNull(); // mall is locked for a new player: refused locally, no crash
    expect(gateway.calls.length).toBe(before);
  });

  it('New game forgets the old player on this device at once (shared computers)', async () => {
    const { store, storage, gateway } = makeStore();
    gateway.forgetPlayer = vi.fn();
    store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    store.submit('grocery', groceryRun);
    await settle();
    const anaId = store.getState().playerId;
    store.newGame();
    expect(store.getState()).toMatchObject({ game: { player: { name: '' } }, playerId: null, pending: 0 });
    expect(storage.getItem(CACHE_KEY)).toBeNull(); // a refresh now shows no Continue
    expect(gateway.forgetPlayer).toHaveBeenCalledWith({ id: anaId, token: null });
    expect(makeStore({ storage }).store.getState().game.player.name).toBe('');
    store.confirmCharacter({ name: 'Ben', avatar: 'boy' });
    await settle();
    expect(JSON.parse(storage.getItem(CACHE_KEY)).game).toMatchObject({ player: { name: 'Ben' }, xp: 0 });
  });

  describe('player token', () => {
    /** The local gateway behind an API-like lock: create hands out a token, everything else needs it. */
    function lockedGateway(storage = memoryStorage()) {
      const gw = flakyGateway(storage);
      const need = (fn) => async (key, ...rest) => {
        if (key.token !== 'secret') throw new GatewayError('rejected', 'This player needs its token', { status: 401, code: 'UNAUTHORIZED' });
        return fn(key, ...rest);
      };
      const create = gw.createPlayer;
      gw.createPlayer = async (input) => ({ ...(await create(input)), token: 'secret' });
      for (const k of ['startSession', 'getProgress', 'submitResult', 'dismissBrokeEvent']) gw[k] = need(gw[k]);
      return gw;
    }
    it('keeps the token from create, caches it, and sends it after a refresh', async () => {
      const storage = memoryStorage();
      const gateway = lockedGateway();
      const a = makeStore({ gateway, storage });
      a.store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
      a.store.submit('grocery', groceryRun);
      await settle();
      expect(a.store.getState()).toMatchObject({ pending: 0, sync: { status: 'saved' } });
      expect(JSON.parse(storage.getItem(CACHE_KEY)).token).toBe('secret');
      expect(a.store.getState()).not.toHaveProperty('token'); // the UI never sees it
      const b = makeStore({ gateway, storage });
      await b.store.init();
      expect(b.store.getState().game.completed).toEqual(['grocery']);
    });
    it('a player cached before tokens claims one from its next session', async () => {
      const storage = memoryStorage();
      const gateway = flakyGateway(storage);
      const a = makeStore({ gateway, storage });
      a.store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
      await settle();
      const session = gateway.startSession;
      gateway.startSession = async (key) => ({ ...(await session(key)), token: 'claimed' });
      await makeStore({ gateway, storage }).store.init();
      expect(JSON.parse(storage.getItem(CACHE_KEY)).token).toBe('claimed');
    });
  });

  it('welcome back: from the cached save at once, then from the session', async () => {
    const day = 24 * 60 * 60 * 1000;
    const storage = memoryStorage();
    let t = Date.UTC(2026, 0, 1);
    const gateway = flakyGateway(storage, () => t);
    const a = makeStore({ gateway, storage, now: () => t });
    a.store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    await settle();
    t += 2 * day;
    const b = makeStore({ gateway, storage, now: () => t });
    expect(b.store.getState().welcomeBack).toBe(true);
    b.store.clearWelcome();
    await b.store.init();
    expect(b.store.getState().welcomeBack).toBe(false); // a dismissed greeting never comes back
  });

  it('pagehide stamps lastPlayed and sends the beacon', async () => {
    const { store, gateway, storage } = makeStore({ now: () => 12345 });
    store.markSeen(); // no player yet: nothing
    expect(gateway.markSeen).not.toHaveBeenCalled();
    store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    await settle();
    store.markSeen();
    expect(gateway.markSeen).toHaveBeenCalledWith({ id: store.getState().playerId, token: null });
    expect(JSON.parse(storage.getItem(CACHE_KEY)).game.lastPlayed).toBe(12345);
  });

  describe('legacy save import', () => {
    const legacy = { player: { name: 'Lola', avatar: 'girl' }, xp: 40, wallet: 336, stars: { grocery: 3 }, caught: ALL_NEEDS, wants: [], badges: ['Smart Shopper'], unlocked: ['grocery', 'home'], completed: ['grocery'], tripBudget: 500, lastPlayed: Date.UTC(2026, 0, 1) };

    it('offers an old wais-save-v1 once; Continue imports it', async () => {
      const storage = memoryStorage({ [LEGACY_KEY]: JSON.stringify(legacy) });
      const { store } = makeStore({ storage });
      expect(store.getState().legacy).toEqual({ name: 'Lola', avatar: 'girl' });
      store.importLegacy();
      expect(store.getState().game).toMatchObject({ xp: 40, unlocked: ['grocery', 'home'] });
      await settle();
      expect(store.getState()).toMatchObject({ legacy: null, pending: 0 });
      expect(store.getState().playerId).toBeTruthy();
      expect(storage.getItem(LEGACY_KEY)).not.toBeNull(); // the old save is left untouched
      expect(makeStore({ storage }).store.getState().legacy).toBeNull();
    });

    it('Start fresh never asks again', () => {
      const storage = memoryStorage({ [LEGACY_KEY]: JSON.stringify(legacy) });
      makeStore({ storage }).store.dismissLegacy();
      expect(storage.getItem(LEGACY_DONE_KEY)).toBeTruthy();
      expect(makeStore({ storage }).store.getState().legacy).toBeNull();
    });

    it('ignores a corrupt or nameless save', () => {
      expect(makeStore({ storage: memoryStorage({ [LEGACY_KEY]: '{oops' }) }).store.getState().legacy).toBeNull();
      expect(makeStore({ storage: memoryStorage({ [LEGACY_KEY]: JSON.stringify({ player: { name: '' } }) }) }).store.getState().legacy).toBeNull();
    });
  });

  it('storage that throws (private mode, full) does not break the game', () => {
    const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('full'); } };
    const store = createGameStore({ gateway: flakyGateway(), storage: broken, log: quiet });
    store.confirmCharacter({ name: 'Ana', avatar: 'girl' });
    expect(store.submit('grocery', groceryRun).stars).toBe(3);
  });
});
