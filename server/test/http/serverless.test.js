/* The Vercel entry (api/index.js -> server/src/serverless.js), called the way Vercel calls it: handler(req, res). */
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import handler from '../../../api/index.js';
import { startTestDatabase } from '../support/database.js';
import { PLAYTHROUGH } from '../support/fixtures.js';

let db;
const saved = { url: process.env.DATABASE_URL, max: process.env.DATABASE_POOL_MAX };
beforeAll(async () => { db = await startTestDatabase(); await db.reset(); });
afterAll(async () => {
  process.env.DATABASE_URL = saved.url ?? '';
  if (saved.url === undefined) delete process.env.DATABASE_URL;
  if (saved.max === undefined) delete process.env.DATABASE_POOL_MAX; else process.env.DATABASE_POOL_MAX = saved.max;
  await db?.stop();
});

describe('serverless handler (Vercel)', () => {
  it('answers 503 with a clear error while no database is configured, and recovers once it is', async () => {
    delete process.env.DATABASE_URL;
    const res = await request(handler).get('/api/health').expect(503);
    expect(res.body.error.code).toBe('UNAVAILABLE');
    process.env.DATABASE_URL = db.url;
    process.env.DATABASE_POOL_MAX = process.env.TEST_DATABASE_URL ? '3' : '1'; // PGlite: one connection
    await request(handler).get('/api/health').expect(200, { status: 'ok', database: 'ok' });
  });

  it('plays the whole game through the function, same origin, no CORS needed', async () => {
    const { body } = await request(handler).post('/api/players').set('Origin', 'https://wais.vercel.app').send({ name: 'Vercel', avatar: 'girl' }).expect(201);
    for (const place of Object.keys(PLAYTHROUGH)) {
      await request(handler).post(`/api/players/${body.player.id}/results/${place}`).set('Authorization', `Bearer ${body.token}`).send(PLAYTHROUGH[place]).expect(200);
    }
    const final = await request(handler).get(`/api/players/${body.player.id}/final-stats`).set('Authorization', `Bearer ${body.token}`).expect(200);
    expect(final.body.finalStats.badges).toHaveLength(8);
  });
});
