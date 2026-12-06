import { playerIdParam } from './schemas.js';

/** The player token from `Authorization: Bearer <token>`, or from the body (sendBeacon cannot set headers). */
function tokenOf(req) {
  const header = req.get('authorization');
  if (header && /^Bearer\s+/i.test(header)) return header.replace(/^Bearer\s+/i, '').trim();
  const body = req.body;
  return body && typeof body === 'object' && typeof body.token === 'string' ? body.token : undefined;
}

/**
 * THE auth seam. Every player route goes through this one middleware: the request must carry the player's
 * secret token (issued when the player was created). Without it, knowing a player's ID is not enough:
 * 401 for a missing or wrong token, 404 for an unknown player, 422 for a malformed ID. Real accounts (a login)
 * would change only this function.
 */
export const identifyPlayer = (useCases) => async (req, _res, next) => {
  const { id } = playerIdParam.parse(req.params); // a malformed id is a 422 before any use case runs
  await useCases.authenticatePlayer(id.toLowerCase(), tokenOf(req));
  req.playerId = id.toLowerCase();
  next();
};
