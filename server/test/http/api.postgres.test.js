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
    for (const place of Object.keys(PLAYTHROUGH)) {
      await request(container.app).post(`/api/players/${id}/results/${place}`).send(PLAYTHROUGH[place]).expect(200);
    }
    const { body } = await request(container.app).post(`/api/players/${id}/session`).expect(200);
    expect(body.welcomeBack).toBe(false);
    expect(body.progress).toMatchObject({
      player: { name: 'José 李', avatar: 'boy' },
      stars: { grocery: 3, home: 3, cafe: 3, mall: 3, bank: 2, townhall: 2 },
      completed: ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'],
      badges: ['Smart Shopper', 'Budget Master', 'Phish Spotter', 'Scam Buster', 'Smart Saver', 'Secure Account', 'Tax Aware', 'Bookkeeper'],
    });
    const rows = await db.pool.query('SELECT count(*)::int AS n FROM place_progress WHERE player_id = $1', [id]);
    expect(rows.rows[0].n).toBe(6);
  });
});
