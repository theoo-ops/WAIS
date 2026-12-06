import { createPlayer as newPlayer } from '../../domain/player.js';
import { blankProgress, toProgressDTO } from '../../domain/progress.js';

/**
 * CreatePlayer: a new player starts a fresh game (also how "New game" and "Play again" work). With a TokenService,
 * the player also gets its secret token: returned once, here, and stored only as a hash.
 * @returns {(input: { name: string, avatar: string }) => Promise<{ player: { id, name, avatar }, progress: object, token: string|null }>}
 */
export const makeCreatePlayer = ({ players, progress, clock, ids, tokens }) => async ({ name, avatar } = {}) => {
  const now = clock.now();
  const issued = tokens ? await tokens.issue() : null;
  const player = newPlayer({ id: ids.newId(), name, avatar, createdAt: now, tokenHash: issued?.hash ?? null });
  await players.create(player);
  const saved = await progress.save({ ...blankProgress(player.id), lastPlayed: now });
  return { player: { id: player.id, name: player.name, avatar: player.avatar }, progress: toProgressDTO(player, saved), token: issued?.token ?? null };
};
