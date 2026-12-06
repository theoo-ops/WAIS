/* End to end through the real composition root: Express -> use cases -> Postgres (PGlite or TEST_DATABASE_URL). */
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createContainer } from '../../src/config/container.js';
import { startTestDatabase } from '../support/database.js';
import { PLAYTHROUGH } from '../support/fixtures.js';

let db;
let container;
beforeAll(async () => {
  db = await startTestDatabase();
  await db.reset();
  container = await createContainer({ databaseUrl: db.url, corsOrigins: [], pool: db.pool, log: { error: () => {} } });
});
afterAll(async () => { await container?.close(); await db?.stop(); });

describe('API on Postgres', () => {
  it('health checks the database', async () => {
    await request(container.app).get('/api/health').expect(200, { status: 'ok', database: 'ok' });
  });

  it('a full playthrough persists; a new session sees it', async () => {
    const { body: created } = await request(container.app).post('/api/players').send({ name: 'José 李', avatar: 'boy' }).expect(201);
    const id = created.player.id;
    expect(created.token).toMatch(/^[\w-]{43}$/); // 32 random bytes, base64url
    for (const place of Object.keys(PLAYTHROUGH)) {
      await request(container.app).post(`/api/players/${id}/results/${place}`).set('Authorization', `Bearer ${created.token}`).send(PLAYTHROUGH[place]).expect(200);
    }
    const { body } = await request(container.app).post(`/api/players/${id}/session`).set('Authorization', `Bearer ${created.token}`).expect(200);
    expect(body.welcomeBack).toBe(false);
    expect(body.progress).toMatchObject({
      player: { name: 'José 李', avatar: 'boy' },
      stars: { grocery: 3, home: 3, cafe: 3, mall: 3, bank: 2, townhall: 2 },
      completed: ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'],
      badges: ['Smart Shopper', 'Budget Master', 'Phish Spotter', 'Scam Buster', 'Smart Saver', 'Secure Account', 'Tax Aware', 'Bookkeeper'],
    });
    const rows = await db.pool.query('SELECT count(*)::int AS n FROM place_progress WHERE player_id = $1', [id]);
    expect(rows.rows[0].n).toBe(6);
    const stored = await db.pool.query('SELECT token_hash FROM players WHERE id = $1', [id]);
    expect(stored.rows[0].token_hash).toMatch(/^[0-9a-f]{64}$/); // only the SHA-256 is kept
    expect(stored.rows[0].token_hash).not.toContain(created.token);
    await request(container.app).get(`/api/players/${id}/progress`).expect(401);
  });

  it('a player saved before tokens claims one on its next session, once', async () => {
    const { body: created } = await request(container.app).post('/api/players').send({ name: 'Old', avatar: 'boy' }).expect(201);
    const id = created.player.id;
    await db.pool.query('UPDATE players SET token_hash = NULL WHERE id = $1', [id]); // as saved before this migration
    const { body } = await request(container.app).post(`/api/players/${id}/session`).expect(200);
    expect(body.token).toMatch(/^[\w-]{43}$/);
    await request(container.app).post(`/api/players/${id}/session`).expect(401);
    const again = await request(container.app).post(`/api/players/${id}/session`).set('Authorization', `Bearer ${body.token}`).expect(200);
    expect(again.body.token).toBeNull();
  });
});
