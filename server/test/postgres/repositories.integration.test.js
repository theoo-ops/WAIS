import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { blankProgress, createUseCases } from '@wais/core';
import { FixedClock, SequentialIdGenerator, playerRepositoryContract as pc, progressRepositoryContract as prc } from '@wais/core/testing';
import { PostgresPlayerRepository, PostgresProgressRepository, migrate } from '../../src/adapters/outbound/postgres/index.js';
import { startTestDatabase } from '../support/database.js';

let db;
beforeAll(async () => { db = await startTestDatabase(); });
afterAll(async () => { await db?.stop(); });

const repos = async () => {
  await db.reset();
  return { players: new PostgresPlayerRepository(db.pool), progress: new PostgresProgressRepository(db.pool) };
};

const t = { describe, it, expect, beforeEach };
pc(t, async () => (await repos()).players, 'PostgresPlayerRepository');
prc(t, repos, 'PostgresProgressRepository');

describe('Postgres schema', () => {
  beforeEach(() => db.reset());
  const ID = '00000000-0000-4000-8000-0000000000bb';
  const insertPlayer = (name, avatar = 'boy') => db.pool.query('INSERT INTO players (id, name, avatar) VALUES ($1, $2, $3)', [ID, name, avatar]);

  it('enforces the 14-character name limit and the avatar list', async () => {
    await expect(insertPlayer('')).rejects.toThrow(/check/i);
    await expect(insertPlayer('x'.repeat(15))).rejects.toThrow(/check/i);
    await expect(insertPlayer('Ana', 'dragon')).rejects.toThrow(/check/i);
    await insertPlayer('😀'.repeat(7)); // 14 UTF-16 units, 7 code points: what the client accepts, the DB accepts
  });

  it('refuses negative money, stars above 3 and a completed place that is not unlocked', async () => {
    const players = new PostgresPlayerRepository(db.pool);
    const progress = new PostgresProgressRepository(db.pool);
    await players.create({ id: ID, name: 'Ana', avatar: 'girl', createdAt: 0 });
    await expect(progress.save({ ...blankProgress(ID), wallet: -1 })).rejects.toThrow(/check/i);
    await expect(progress.save({ ...blankProgress(ID), stars: { grocery: 4 } })).rejects.toThrow(/check/i);
    await expect(progress.save({ ...blankProgress(ID), completed: ['home'] })).rejects.toThrow(/check/i);
    expect(await progress.findByPlayerId(ID)).toBeNull(); // each failed save rolled back as a whole
  });

  it('cascades: deleting a player removes their progress, places and badges', async () => {
    const players = new PostgresPlayerRepository(db.pool);
    const progress = new PostgresProgressRepository(db.pool);
    await players.create({ id: ID, name: 'Ana', avatar: 'girl', createdAt: 0 });
    await progress.save({ ...blankProgress(ID), badges: ['Smart Shopper'], stars: { grocery: 3 } });
    await db.pool.query('DELETE FROM players WHERE id = $1', [ID]);
    const counts = await db.pool.query(`SELECT (SELECT count(*) FROM progress) + (SELECT count(*) FROM place_progress) + (SELECT count(*) FROM player_badges) AS n`);
    expect(Number(counts.rows[0].n)).toBe(0);
  });

  it('treats a malformed id as not found instead of raising', async () => {
    expect(await new PostgresPlayerRepository(db.pool).findById('not-a-uuid')).toBeNull();
    expect(await new PostgresProgressRepository(db.pool).findByPlayerId("1'; DROP TABLE players; --")).toBeNull();
  });

  it('migrations are idempotent', async () => {
    expect(await migrate({ databaseUrl: db.url })).toEqual([]);
  });
});

describe('use cases on Postgres', () => {
  beforeEach(() => db.reset());
  it('two concurrent results for one player both land (optimistic concurrency + retry)', async () => {
    const r = await repos();
    const uc = createUseCases({ ...r, clock: new FixedClock(), ids: new SequentialIdGenerator() });
    const { player } = await uc.createPlayer({ name: 'Ana', avatar: 'girl' });
    await Promise.all([
      uc.submitResult.grocery(player.id, { caught: { rice: 1, eggs: 2, soap: 3, busfare: 2 }, wants: [] }),
      uc.markSeen(player.id),
      uc.markSeen(player.id),
    ]);
    const progress = await uc.getProgress(player.id);
    expect(progress).toMatchObject({ xp: 40, stars: { grocery: 3 }, unlocked: ['grocery', 'home'] });
    const { rows } = await db.pool.query('SELECT version FROM progress WHERE player_id = $1', [player.id]);
    expect(rows[0].version).toBe(4); // create + three saves, none lost
  });
});
