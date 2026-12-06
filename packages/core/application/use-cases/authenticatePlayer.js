import { NotFoundError, UnauthorizedError } from '../../domain/errors.js';

/**
 * AuthenticatePlayer: may this request act as this player? Yes when the token matches the stored hash. A player
 * made before tokens existed (no hash yet) is let through until its next session gives it a token.
 * Resolves, or throws NotFoundError (no such player) / UnauthorizedError (missing or wrong token).
 */
export const makeAuthenticatePlayer = ({ players, tokens }) => async (playerId, token) => {
  const player = await players.findById(playerId);
  if (!player) throw new NotFoundError();
  if (!player.tokenHash) return;
  if (!tokens || typeof token !== 'string' || !token || !(await tokens.verify(token, player.tokenHash))) throw new UnauthorizedError();
};
