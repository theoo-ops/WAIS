import { toProgressDTO } from '../../domain/progress.js';
import { loadPlayerProgress } from './shared/load.js';

/** GetProgress: the player's progress DTO. */
export const makeGetProgress = (deps) => async (playerId) => {
  const { player, progress } = await loadPlayerProgress(deps, playerId);
  return toProgressDTO(player, progress);
};
