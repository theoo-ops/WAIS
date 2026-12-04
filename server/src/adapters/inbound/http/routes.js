import { Router } from 'express';
import { HttpError } from './errors.js';
import { identifyPlayer } from './identity.js';
import { createPlayerBody, importBody, placeParam, resultBodies } from './schemas.js';

/** All /api routes. Handlers only translate HTTP <-> use cases; no game rule lives here. */
export function apiRoutes(useCases, { health }) {
  const r = Router();

  r.get('/health', async (_req, res) => {
    const checks = await health().catch(() => ({ database: 'down' }));
    const ok = Object.values(checks).every((v) => v === 'ok');
    res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'degraded', ...checks });
  });

  r.post('/players', async (req, res) => {
    const { name, avatar } = createPlayerBody.parse(req.body);
    res.status(201).json(await useCases.createPlayer({ name, avatar }));
  });

  r.post('/players/import', async (req, res) => {
    const { save } = importBody.parse(req.body);
    res.status(201).json(await useCases.importLegacySave(save));
  });

  r.post('/players/:id/session', identifyPlayer, async (req, res) => {
    res.json(await useCases.startSession(req.playerId));
  });

  // sendBeacon on pagehide: no useful body, nobody reads the answer.
  r.post('/players/:id/seen', identifyPlayer, async (req, res) => {
    await useCases.markSeen(req.playerId);
    res.status(204).end();
  });

  r.get('/players/:id/progress', identifyPlayer, async (req, res) => {
    res.json({ progress: await useCases.getProgress(req.playerId) });
  });

  r.post('/players/:id/results/:place', identifyPlayer, async (req, res) => {
    const place = placeParam.safeParse(req.params.place);
    if (!place.success) throw new HttpError(404, 'NOT_FOUND', 'Unknown place');
    const input = resultBodies[place.data].parse(req.body);
    res.json(await useCases.submitResult[place.data](req.playerId, input));
  });

  r.post('/players/:id/broke-seen', identifyPlayer, async (req, res) => {
    res.json({ progress: await useCases.dismissBrokeEvent(req.playerId) });
  });

  r.get('/players/:id/final-stats', identifyPlayer, async (req, res) => {
    res.json({ finalStats: await useCases.getFinalStats(req.playerId) });
  });

  return r;
}
