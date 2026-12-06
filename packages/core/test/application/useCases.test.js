import { beforeEach, describe, expect, it } from 'vitest';
import { AWAY_MS, ConcurrencyError, NotFoundError, PlaceLockedError, UnauthorizedError, ValidationError, createUseCases } from '../../index.js';
import { FixedClock, createInMemoryDeps } from '../../testing/index.js';

const SAFE = [true, false, false, true, false, true];
const FULL_RUN = {
  grocery: { caught: { rice: 1, eggs: 2, soap: 3, busfare: 2 }, wants: [] },
  home: { start: { food: 166, transport: 50, savings: 50, fun: 70 }, choices: ['transport', 'food', 'fun', 'food', 'food', null, null] }, // ends 36/20/50/20
  cafe: { flags: ['sender', 'deadline', 'grammar', 'link'], links: SAFE.map((saysSafe, i) => ({ i, saysSafe })) },
  mall: { shop: 'B' },
  bank: { goalFirstTry: true, securityFirstTry: true },
  townhall: { mistakes: 0 },
};

describe('use cases (in-memory adapters)', () => {
  let deps;
  let uc;
  let clock;
  beforeEach(() => {
    clock = new FixedClock(Date.UTC(2026, 0, 1, 9));
    deps = createInMemoryDeps(clock);
    uc = createUseCases(deps);
  });

  describe('player tokens', () => {
    it('CreatePlayer returns the token once and stores only its hash', async () => {
      const { player, token } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
      expect(token).toBe('tok-1');
      expect((await deps.players.findById(player.id)).tokenHash).toBe('hash:tok-1');
    });
    it('AuthenticatePlayer accepts the right token and refuses a missing or wrong one', async () => {
      const { player, token } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
      await expect(uc.authenticatePlayer(player.id, token)).resolves.toBeUndefined();
      await expect(uc.authenticatePlayer(player.id, undefined)).rejects.toBeInstanceOf(UnauthorizedError);
      await expect(uc.authenticatePlayer(player.id, 'tok-999')).rejects.toBeInstanceOf(UnauthorizedError);
      await expect(uc.authenticatePlayer('00000000-0000-4000-8000-00000000dead', token)).rejects.toBeInstanceOf(NotFoundError);
    });
    it('a player from before tokens is let through, then claims a token at its next session (once)', async () => {
      await deps.players.create({ id: 'old-1', name: 'Old', avatar: 'boy', createdAt: 1, tokenHash: null });
      await deps.progress.save({ ...(await import('../../index.js')).blankProgress('old-1') });
      await expect(uc.authenticatePlayer('old-1', undefined)).resolves.toBeUndefined();
      const first = await uc.startSession('old-1');
      expect(first.token).toBeTruthy();
      await expect(uc.authenticatePlayer('old-1', undefined)).rejects.toBeInstanceOf(UnauthorizedError);
      await expect(uc.authenticatePlayer('old-1', first.token)).resolves.toBeUndefined();
      expect((await uc.startSession('old-1')).token).toBeNull();
    });
    it('ImportLegacySave gives the new player a token too', async () => {
      const { token } = await uc.importLegacySave({ player: { name: 'Ana', avatar: 'girl' }, completed: [] });
      expect(token).toMatch(/^tok-/);
    });
    it('without a TokenService (browser-only mode) players have no token', async () => {
      const local = createUseCases({ ...createInMemoryDeps(clock), tokens: undefined });
      const { player, token } = await local.createPlayer({ name: 'Ana', avatar: 'girl' });
      expect(token).toBeNull();
      await expect(local.authenticatePlayer(player.id, undefined)).resolves.toBeUndefined();
    });
  });

  it('refuses to wire an adapter that does not implement its port', () => {
    expect(() => createUseCases({ ...deps, clock: {} })).toThrow(/Clock adapter is missing: now/);
  });

  it('CreatePlayer validates and returns the player and a fresh progress DTO', async () => {
    const { player, progress } = await uc.createPlayer({ name: '  Ana   Liza ', avatar: 'girl' });
    expect(player).toEqual({ id: '00000000-0000-4000-8000-000000000001', name: 'Ana Liza', avatar: 'girl' });
    expect(progress).toMatchObject({ player: { name: 'Ana Liza', avatar: 'girl' }, wallet: 500, unlocked: ['grocery'], lastPlayed: clock.now(), brokeEvent: false });
    await expect(uc.createPlayer({ name: '', avatar: 'girl' })).rejects.toBeInstanceOf(ValidationError);
  });

  it('a full playthrough, grocery to town hall, ends with 100% and all eight badges', async () => {
    const { player } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
    const facts = {};
    let progress;
    for (const place of ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall']) {
      ({ facts: facts[place], progress } = await uc.submitResult[place](player.id, FULL_RUN[place]));
    }
    expect(Object.values(facts).map((f) => f.stars)).toEqual([3, 3, 3, 3, 3, 3]);
    expect(progress).toMatchObject({ wallet: 126, xp: 40 + 60 + 60 + 60 + 60 + 60, completed: ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'], villain: 'Mr. Phish' });
    expect(await uc.getFinalStats(player.id)).toEqual({
      saved: 1500, scams: 4, accuracy: 100,
      badges: ['Smart Shopper', 'Budget Master', 'Phish Spotter', 'Scam Buster', 'Smart Saver', 'Secure Account', 'Tax Aware', 'Bookkeeper'],
    });
    expect(await uc.getProgress(player.id)).toEqual(progress);
  });

  it('a locked place answers PlaceLockedError and saves nothing', async () => {
    const { player, progress } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
    await expect(uc.submitResult.bank(player.id, FULL_RUN.bank)).rejects.toBeInstanceOf(PlaceLockedError);
    expect(await uc.getProgress(player.id)).toEqual(progress);
  });

  it('an unknown player answers NotFoundError', async () => {
    const ghost = '00000000-0000-4000-8000-00000000dead';
    await expect(uc.getProgress(ghost)).rejects.toBeInstanceOf(NotFoundError);
    await expect(uc.startSession(ghost)).rejects.toBeInstanceOf(NotFoundError);
    await expect(uc.submitResult.grocery(ghost, FULL_RUN.grocery)).rejects.toBeInstanceOf(NotFoundError);
  });

  it('every saved result stamps lastPlayed; the scam shop saves nothing', async () => {
    const { player } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
    clock.advance(60_000);
    expect((await uc.submitResult.grocery(player.id, FULL_RUN.grocery)).progress.lastPlayed).toBe(clock.now());
    for (const place of ['home', 'cafe']) await uc.submitResult[place](player.id, FULL_RUN[place]);
    const before = await deps.progress.findByPlayerId(player.id);
    clock.advance(60_000);
    const { facts, progress } = await uc.submitResult.mall(player.id, { shop: 'A' });
    expect(facts).toEqual({ stars: 0, xpGain: 0, badge: null });
    expect(progress.lastPlayed).toBe(before.lastPlayed);
    expect((await deps.progress.findByPlayerId(player.id)).version).toBe(before.version);
  });

  describe('StartSession and the 24-hour welcome back', () => {
    it('is false right after playing, true after 24 h away, and is decided before lastPlayed is stamped', async () => {
      const { player } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
      expect((await uc.startSession(player.id)).welcomeBack).toBe(false);
      clock.advance(AWAY_MS - 1);
      expect((await uc.startSession(player.id)).welcomeBack).toBe(false); // and this stamps lastPlayed again
      clock.advance(AWAY_MS);
      const s = await uc.startSession(player.id);
      expect(s.welcomeBack).toBe(true);
      expect(s.progress.lastPlayed).toBe(clock.now());
      expect((await uc.startSession(player.id)).welcomeBack).toBe(false);
    });
    it('MarkSeen (the pagehide beacon) restarts the 24 hours', async () => {
      const { player } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
      clock.advance(AWAY_MS - 1000);
      await uc.markSeen(player.id);
      clock.advance(2000);
      expect((await uc.startSession(player.id)).welcomeBack).toBe(false);
    });
  });

  it('DismissBrokeEvent: three 1-star results raise brokeEvent until dismissed', async () => {
    const { player } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
    await uc.submitResult.grocery(player.id, { caught: { rice: 1, eggs: 2, soap: 3, busfare: 2 }, wants: ['candy', 'candy', 'candy'] });
    await uc.submitResult.home(player.id, { start: { food: 0, transport: 0, savings: 0, fun: 306 }, choices: ['fun', 'fun', 'fun', 'fun', 'fun', 'fun', null] });
    const { progress } = await uc.submitResult.cafe(player.id, { flags: [], links: SAFE.map((s, i) => ({ i, saysSafe: s })) });
    expect(progress.stars).toEqual({ grocery: 1, home: 1, cafe: 1 });
    expect(progress.brokeEvent).toBe(true);
    const after = await uc.dismissBrokeEvent(player.id);
    expect(after).toMatchObject({ brokeSeen: true, brokeEvent: false });
  });

  it('retries a save that lost an optimistic-concurrency race, on fresh data', async () => {
    const { player } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
    const realSave = deps.progress.save.bind(deps.progress);
    let raced = false;
    deps.progress.save = async (p) => {
      if (!raced) { raced = true; const fresh = await deps.progress.findByPlayerId(p.playerId); await realSave({ ...fresh, brokeSeen: true }); }
      return realSave(p);
    };
    const { progress } = await uc.submitResult.grocery(player.id, FULL_RUN.grocery);
    expect(progress).toMatchObject({ xp: 40, brokeSeen: true }); // both writes survived
  });

  it('gives up after repeated conflicts', async () => {
    const { player } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
    deps.progress.save = async () => { throw new ConcurrencyError(); };
    await expect(uc.submitResult.grocery(player.id, FULL_RUN.grocery)).rejects.toBeInstanceOf(ConcurrencyError);
  });

  describe('ImportLegacySave', () => {
    it('stores a migrated save as a new player and keeps its lastPlayed', async () => {
      const legacy = { player: { name: 'Ana', avatar: 'girl' }, xp: 40, wallet: 336, stars: { grocery: 3 }, badges: ['Smart Shopper'], unlocked: ['grocery', 'home'], completed: ['grocery'], tripBudget: 500, lastPlayed: clock.now() - 2 * AWAY_MS };
      const { player, progress } = await uc.importLegacySave(legacy);
      expect(player.name).toBe('Ana');
      expect(progress).toMatchObject({ xp: 40, wallet: 336, unlocked: ['grocery', 'home'], tripBudget: 500 });
      expect((await uc.startSession(player.id)).welcomeBack).toBe(true);
      expect((await uc.submitResult.home(player.id, FULL_RUN.home)).facts.stars).toBe(3); // allowance = imported wallet 336
    });
    it('rejects an invalid save and stores nothing', async () => {
      await expect(uc.importLegacySave({ player: { name: 'Ana', avatar: 'girl' }, wallet: -1, completed: [] })).rejects.toBeInstanceOf(ValidationError);
      expect(await deps.players.findById('00000000-0000-4000-8000-000000000001')).toBeNull();
    });
  });
});
