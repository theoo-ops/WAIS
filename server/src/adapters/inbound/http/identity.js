import { playerIdParam } from './schemas.js';

/**
 * THE auth seam. There is no authentication yet: a player is whoever knows their UUID (see README,
 * "Limitations"). Every player route goes through this one middleware, so adding real auth later means
 * changing only this function: verify a session or token here and check it owns req.params.id.
 */
export function identifyPlayer(req, _res, next) {
  const { id } = playerIdParam.parse(req.params); // a malformed id is a 422 before any use case runs
  req.playerId = id.toLowerCase();
  next();
}
