/*
 * Port contract suites, shared by every adapter (in-memory, Postgres, localStorage). The test functions are
 * passed in so the core never imports a test runner:
 *   playerRepositoryContract({ describe, it, expect, beforeEach }, async () => repo)
 */
import { ConcurrencyError } from '../domain/errors.js';
import { blankProgress } from '../domain/progress.js';

const ID = '00000000-0000-4000-8000-0000000000aa';

export function playerRepositoryContract({ describe, it, expect, beforeEach }, makeRepo, label = 'PlayerRepository') {
  describe(`${label} contract`, () => {
    let repo;
    beforeEach(async () => { repo = await makeRepo(); });

    it('returns null for an unknown id', async () => {
      expect(await repo.findById(ID)).toBeNull();
    });

    it('stores and finds a player, keeping name, avatar, createdAt and token hash', async () => {
      const player = { id: ID, name: 'Zoë 李', avatar: 'girl', createdAt: Date.UTC(2026, 0, 1), tokenHash: 'a'.repeat(64) };
      await repo.create(player);
      expect(await repo.findById(ID)).toEqual(player);
    });

    it('gives a tokenless (older) player a token hash once, and never replaces an existing one', async () => {
      await repo.create({ id: ID, name: 'Ana', avatar: 'girl', createdAt: 1, tokenHash: null });
      expect((await repo.findById(ID)).tokenHash).toBeNull();
      await repo.setTokenHash(ID, 'b'.repeat(64));
      await repo.setTokenHash(ID, 'c'.repeat(64));
      expect((await repo.findById(ID)).tokenHash).toBe('b'.repeat(64));
    });

    it('refuses to reuse an id', async () => {
      await repo.create({ id: ID, name: 'A', avatar: 'boy', createdAt: 1, tokenHash: null });
      await expect(repo.create({ id: ID, name: 'B', avatar: 'boy', createdAt: 2, tokenHash: null })).rejects.toThrow();
    });
  });
}

/** `makeRepos` resolves to { players, progress }; the player row may be required by a foreign key. */
export function progressRepositoryContract({ describe, it, expect, beforeEach }, makeRepos, label = 'ProgressRepository') {
  describe(`${label} contract`, () => {
    let repos;
    beforeEach(async () => {
      repos = await makeRepos();
      await repos.players.create({ id: ID, name: 'Ana', avatar: 'girl', createdAt: Date.UTC(2026, 0, 1), tokenHash: null });
    });

    it('returns null when there is no progress', async () => {
      expect(await repos.progress.findByPlayerId(ID)).toBeNull();
    });

    it('inserts a new aggregate (version 0) and returns it at version 1', async () => {
      const saved = await repos.progress.save(blankProgress(ID));
      expect(saved).toEqual({ ...blankProgress(ID), version: 1 });
      expect(await repos.progress.findByPlayerId(ID)).toEqual(saved);
    });

    it('round-trips every field of a full aggregate', async () => {
      const first = await repos.progress.save(blankProgress(ID));
      const full = {
        ...first,
        wallet: 290, xp: 260, tripBudget: 500, weekBudget: 336, villain: 'Mr. Phish', brokeSeen: true, lastPlayed: Date.UTC(2026, 0, 2, 3, 4, 5, 678),
        caught: { rice: 1, eggs: 2, soap: 3, busfare: 2 }, wants: ['candy', 'candy', 'sneakers'], envelopes: { food: 80, transport: 70, savings: 100, fun: 40 },
        stars: { grocery: 0, home: 3, cafe: 1 }, unlocked: ['grocery', 'home', 'cafe', 'mall'], completed: ['home', 'cafe'],
        badges: ['Budget Master', 'Phish Spotter'],
      };
      const saved = await repos.progress.save(full);
      expect(saved).toEqual({ ...full, version: 2 });
      const found = await repos.progress.findByPlayerId(ID);
      expect(found).toEqual(saved);
      expect(found.stars).toHaveProperty('grocery', 0); // a played-but-0-star place is not the same as never played
      expect(found.stars).not.toHaveProperty('mall');
    });

    it('keeps badges in the order they were earned across saves', async () => {
      let p = await repos.progress.save(blankProgress(ID));
      p = await repos.progress.save({ ...p, badges: ['Smart Shopper'] });
      p = await repos.progress.save({ ...p, badges: ['Smart Shopper', 'Smart Saver', 'Secure Account'] });
      expect((await repos.progress.findByPlayerId(ID)).badges).toEqual(['Smart Shopper', 'Smart Saver', 'Secure Account']);
    });

    it('rejects a stale version (optimistic concurrency) and keeps the winner', async () => {
      const v1 = await repos.progress.save(blankProgress(ID));
      await repos.progress.save({ ...v1, xp: 40 });
      await expect(repos.progress.save({ ...v1, xp: 999 })).rejects.toBeInstanceOf(ConcurrencyError);
      expect((await repos.progress.findByPlayerId(ID)).xp).toBe(40);
    });

    it('rejects inserting twice', async () => {
      await repos.progress.save(blankProgress(ID));
      await expect(repos.progress.save(blankProgress(ID))).rejects.toBeInstanceOf(ConcurrencyError);
    });

    it('does not share mutable state with callers', async () => {
      const saved = await repos.progress.save(blankProgress(ID));
      saved.badges.push('Smart Shopper');
      saved.caught.rice = 9;
      const found = await repos.progress.findByPlayerId(ID);
      expect(found.badges).toEqual([]);
      expect(found.caught.rice).toBe(0);
    });
  });
}
