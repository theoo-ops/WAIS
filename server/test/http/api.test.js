import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { AWAY_MS, createUseCases } from '@wais/core';
import { FixedClock, createInMemoryDeps } from '@wais/core/testing';
import { createApp } from '../../src/adapters/inbound/http/index.js';
import { PLAYTHROUGH } from '../support/fixtures.js';

const GHOST = '00000000-0000-4000-8000-00000000dead';
const ORIGIN = 'http://localhost:5173';

describe('HTTP API (in-memory use cases)', () => {
  let app;
  let clock;
  let errors;
  beforeEach(() => {
    clock = new FixedClock(Date.UTC(2026, 0, 1, 9));
    errors = [];
    app = createApp({ useCases: createUseCases(createInMemoryDeps(clock)), corsOrigins: [ORIGIN], health: async () => ({ database: 'ok' }), log: { error: (m) => errors.push(m) } });
  });
  const newPlayer = async (body = { name: 'Ana', avatar: 'girl' }) => (await request(app).post('/api/players').send(body).expect(201)).body;

  it('GET /api/health', async () => {
    await request(app).get('/api/health').expect(200, { status: 'ok', database: 'ok' });
  });

  it('GET /api/health reports a down database with 503', async () => {
    const down = createApp({ useCases: createUseCases(createInMemoryDeps()), corsOrigins: [], health: async () => ({ database: 'down' }) });
    await request(down).get('/api/health').expect(503, { status: 'degraded', database: 'down' });
  });

  describe('POST /api/players', () => {
    it('creates a player and returns the progress DTO', async () => {
      const body = await newPlayer({ name: 'Zoë 😀', avatar: 'girl' });
      expect(body.player).toMatchObject({ name: 'Zoë 😀', avatar: 'girl' });
      expect(body.player.id).toMatch(/^[0-9a-f-]{36}$/);
      expect(body.progress).toMatchObject({ player: { name: 'Zoë 😀', avatar: 'girl' }, wallet: 500, xp: 0, unlocked: ['grocery'], brokeEvent: false });
    });
    it.each([
      ['an empty name', { name: '   ', avatar: 'boy' }],
      ['a 15-character name', { name: 'x'.repeat(15), avatar: 'boy' }],
      ['an unknown avatar', { name: 'Ana', avatar: 'cat' }],
      ['extra fields', { name: 'Ana', avatar: 'boy', xp: 9999 }],
      ['no body', undefined],
    ])('answers 422 for %s', async (_, body) => {
      const res = await request(app).post('/api/players').send(body).expect(422);
      expect(res.body.error.code).toBe('INVALID_INPUT');
    });
    it('answers 400 for malformed JSON', async () => {
      await request(app).post('/api/players').set('Content-Type', 'application/json').send('{"name":').expect(400);
    });
    it('answers 413 for a huge body', async () => {
      await request(app).post('/api/players').send({ name: 'x'.repeat(40_000), avatar: 'boy' }).expect(413);
    });
  });

  it('plays the whole game over HTTP, then reports final stats', async () => {
    const { player, token } = await newPlayer();
    let res;
    for (const place of Object.keys(PLAYTHROUGH)) {
      res = await request(app).post(`/api/players/${player.id}/results/${place}`).set('Authorization', `Bearer ${token}`).send(PLAYTHROUGH[place]).expect(200);
      expect(res.body.facts).toHaveProperty('stars');
    }
    expect(res.body.progress.completed).toEqual(['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall']);
    const stats = await request(app).get(`/api/players/${player.id}/final-stats`).set('Authorization', `Bearer ${token}`).expect(200);
    expect(stats.body.finalStats).toEqual({ saved: 1500, scams: 4, accuracy: Math.round((3 + 3 + 3 + 3 + 2 + 2) / 18 * 100), badges: expect.arrayContaining(['Smart Shopper', 'Bookkeeper']) });
    const got = await request(app).get(`/api/players/${player.id}/progress`).set('Authorization', `Bearer ${token}`).expect(200);
    expect(got.body.progress).toEqual(res.body.progress);
  });

  it('returns the facts the explanation text needs', async () => {
    const { player, token } = await newPlayer();
    const g = await request(app).post(`/api/players/${player.id}/results/grocery`).set('Authorization', `Bearer ${token}`).send({ caught: { rice: 1, eggs: 2, soap: 3, busfare: 1 }, wants: ['candy'] }).expect(200);
    expect(g.body.facts).toEqual({ stars: 1, xpGain: 20, badge: null, allNeeds: false, spent: 159 });
  });

  describe('results: what the server refuses', () => {
    let id;
    let token;
    beforeEach(async () => { ({ player: { id }, token } = await newPlayer()); });
    const post = (place, body) => request(app).post(`/api/players/${id}/results/${place}`).set('Authorization', `Bearer ${token}`).send(body);

    it('409 for a locked place', async () => {
      const res = await post('bank', PLAYTHROUGH.bank).expect(409);
      expect(res.body.error).toMatchObject({ code: 'PLACE_LOCKED', details: { place: 'bank' } });
    });
    it('422 when the client sends stars, xp, wallet or spent', async () => {
      for (const extra of [{ stars: 3 }, { xp: 100 }, { wallet: 9999 }, { spent: 0 }, { badges: ['Smart Shopper'] }]) {
        await post('grocery', { ...PLAYTHROUGH.grocery, ...extra }).expect(422);
      }
    });
    it('422 for a trip over budget (spent is derived from prices)', async () => {
      // 28 catches fit in a 45 s round, but ₱164 + 20 × ₱25 = ₱664 is more than the ₱500 budget.
      const res = await post('grocery', { caught: PLAYTHROUGH.grocery.caught, wants: Array(20).fill('soda') }).expect(422);
      expect(res.body.error.message).toMatch(/budget/);
    });
    it('422 for an unplayable week', async () => {
      await post('grocery', PLAYTHROUGH.grocery).expect(200);
      await post('home', { ...PLAYTHROUGH.home, start: { food: 0, transport: 0, savings: 0, fun: 0 } }).expect(422);
      const res = await post('home', { ...PLAYTHROUGH.home, choices: ['savings', null, null, null, null, null, null] }).expect(422);
      expect(res.body.error.details).toMatchObject({ field: 'choices', day: 1 });
    });
    it('422 for a bank result carrying a password or OTP', async () => {
      for (const p of ['grocery', 'home', 'cafe', 'mall']) await post(p, PLAYTHROUGH[p]).expect(200);
      await post('bank', { ...PLAYTHROUGH.bank, password: 'Brightville123!' }).expect(422);
      await post('bank', { ...PLAYTHROUGH.bank, otp: '123456' }).expect(422);
    });
    it('422 for mistakes out of bounds; 404 for an unknown place', async () => {
      await post('townhall', { mistakes: -1 }).expect(422);
      await post('townhall', { mistakes: 1000 }).expect(422);
      await post('casino', {}).expect(404);
      await post('townhall', { mistakes: 1, timedOut: 'yes' }).expect(422);
    });
  });

  describe('players that do not exist', () => {
    it.each([
      ['post', '/session'], ['post', '/seen'], ['get', '/progress'], ['post', '/broke-seen'], ['get', '/final-stats'],
    ])('%s %s answers 404', async (method, path) => {
      const res = await request(app)[method](`/api/players/${GHOST}${path}`).expect(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    });
    it('a malformed id answers 422', async () => {
      await request(app).get('/api/players/not-a-uuid/progress').expect(422);
      await request(app).post("/api/players/1'%3B--/results/grocery").send(PLAYTHROUGH.grocery).expect(422);
    });
  });

  describe('player tokens', () => {
    it('create and import hand out a token; the id alone is not enough', async () => {
      const { player, token } = await newPlayer();
      expect(token).toEqual(expect.any(String));
      const paths = [['post', '/session'], ['post', '/seen'], ['get', '/progress'], ['post', '/broke-seen'], ['get', '/final-stats'], ['post', '/results/grocery']];
      for (const [method, path] of paths) {
        const res = await request(app)[method](`/api/players/${player.id}${path}`).expect(401);
        expect(res.body.error.code).toBe('UNAUTHORIZED');
        await request(app)[method](`/api/players/${player.id}${path}`).set('Authorization', 'Bearer wrong').expect(401);
      }
      const imported = await request(app).post('/api/players/import').send({ save: { player: { name: 'Ana', avatar: 'girl' } } }).expect(201);
      expect(imported.body.token).toEqual(expect.any(String));
      await request(app).get(`/api/players/${imported.body.player.id}/progress`).set('Authorization', `Bearer ${token}`).expect(401);
    });
    it('a sendBeacon to /seen carries the token in its text/plain body', async () => {
      const { player, token } = await newPlayer();
      clock.advance(1000);
      await request(app).post(`/api/players/${player.id}/seen`).set('Content-Type', 'text/plain;charset=UTF-8').send(JSON.stringify({ token: 'wrong' })).expect(401);
      await request(app).post(`/api/players/${player.id}/seen`).set('Content-Type', 'text/plain;charset=UTF-8').send(JSON.stringify({ token })).expect(204);
      expect((await request(app).get(`/api/players/${player.id}/progress`).set('Authorization', `Bearer ${token}`)).body.progress.lastPlayed).toBe(clock.now());
    });
  });

  it('POST /session: welcomeBack after 24 h away, decided before lastPlayed is touched', async () => {
    const { player, token } = await newPlayer();
    expect((await request(app).post(`/api/players/${player.id}/session`).set('Authorization', `Bearer ${token}`).expect(200)).body.welcomeBack).toBe(false);
    clock.advance(AWAY_MS);
    const res = await request(app).post(`/api/players/${player.id}/session`).set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body).toMatchObject({ welcomeBack: true, progress: { lastPlayed: clock.now() } });
  });

  it('POST /seen accepts a sendBeacon (text/plain, empty body) and answers 204', async () => {
    const { player, token } = await newPlayer();
    clock.advance(1000);
    await request(app).post(`/api/players/${player.id}/seen`).set('Authorization', `Bearer ${token}`).set('Content-Type', 'text/plain;charset=UTF-8').send('').expect(204);
    expect((await request(app).get(`/api/players/${player.id}/progress`).set('Authorization', `Bearer ${token}`)).body.progress.lastPlayed).toBe(clock.now());
  });

  it('POST /broke-seen', async () => {
    const { player, token } = await newPlayer();
    const res = await request(app).post(`/api/players/${player.id}/broke-seen`).set('Authorization', `Bearer ${token}`).expect(200);
    expect(res.body.progress).toMatchObject({ brokeSeen: true, brokeEvent: false });
  });

  describe('POST /api/players/import', () => {
    const legacy = { player: { name: 'Ana', avatar: 'girl' }, xp: 40, wallet: 336, stars: { grocery: 3 }, badges: ['Smart Shopper'], unlocked: ['grocery', 'home'], completed: ['grocery'], tripBudget: 500, lastPlayed: 1 };
    it('imports a legacy save as a new player', async () => {
      const res = await request(app).post('/api/players/import').send({ save: legacy }).expect(201);
      expect(res.body.progress).toMatchObject({ xp: 40, wallet: 336, unlocked: ['grocery', 'home'], completed: ['grocery'] });
      await request(app).post(`/api/players/${res.body.player.id}/results/home`).set('Authorization', `Bearer ${res.body.token}`).send({ start: { food: 136, transport: 100, savings: 50, fun: 50 }, choices: ['transport', 'food', 'fun', 'food', 'food', null, null] }).expect(200);
    });
    it('rejects a broken save with 422', async () => {
      await request(app).post('/api/players/import').send({ save: { ...legacy, wallet: -1 } }).expect(422);
      await request(app).post('/api/players/import').send({ save: 'nope' }).expect(422);
      await request(app).post('/api/players/import').send(legacy).expect(422);
    });
  });

  describe('security headers and CORS', () => {
    it('sends helmet headers and no x-powered-by', async () => {
      const res = await request(app).get('/api/health');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-powered-by']).toBeUndefined();
    });
    it('allows listed origins only', async () => {
      const ok = await request(app).options('/api/players').set('Origin', ORIGIN).set('Access-Control-Request-Method', 'POST');
      expect(ok.headers['access-control-allow-origin']).toBe(ORIGIN);
      const evil = await request(app).options('/api/players').set('Origin', 'https://evil.example').set('Access-Control-Request-Method', 'POST');
      expect(evil.headers['access-control-allow-origin']).toBeUndefined();
    });
  });

  it('unknown routes answer 404; unexpected errors answer a bare 500 and are logged', async () => {
    await request(app).get('/api/nope').expect(404);
    const broken = createApp({ useCases: { ...createUseCases(createInMemoryDeps()), authenticatePlayer: async () => {}, getProgress: async () => { throw new Error('db exploded'); } }, corsOrigins: [], log: { error: (m) => errors.push(m) } });
    const res = await request(broken).get(`/api/players/${GHOST}/progress`).expect(500);
    expect(res.body).toEqual({ error: { code: 'INTERNAL', message: 'Something went wrong' } });
    expect(errors.join()).toMatch(/db exploded/);
  });
});
