import { finalStats } from '../../domain/finalStats.js';
import { loadPlayerProgress } from './shared/load.js';

/** GetFinalStats: the Finale numbers (saved and scams are hardcoded, see finalStats). */
export const makeGetFinalStats = (deps) => async (playerId) => {
  const { progress } = await loadPlayerProgress(deps, playerId);
  return finalStats(progress);
};
