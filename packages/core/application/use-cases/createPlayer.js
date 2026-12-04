import { createPlayer as newPlayer } from '../../domain/player.js';
import { blankProgress, toProgressDTO } from '../../domain/progress.js';

/**
 * CreatePlayer: a new player starts a fresh game (also how "New game" and "Play again" work).
 * @returns {(input: { name: string, avatar: string }) => Promise<{ player: { id, name, avatar }, progress: object }>}
 */
export const makeCreatePlayer = ({ players, progress, clock, ids }) => async ({ name, avatar } = {}) => {
  const now = clock.now();
  const player = newPlayer({ id: ids.newId(), name, avatar, createdAt: now });
  await players.create(player);
  const saved = await progress.save({ ...blankProgress(player.id), lastPlayed: now });
  return { player: { id: player.id, name: player.name, avatar: player.avatar }, progress: toProgressDTO(player, saved) };
};
