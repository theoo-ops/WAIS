import { touch } from '../../domain/progress.js';
import { updateProgress } from './shared/load.js';

/** MarkSeen: stamps lastPlayed when the page closes (sendBeacon), so a long session counts from its end. */
export const makeMarkSeen = (deps) => async (playerId) => {
  const now = deps.clock.now();
  await updateProgress(deps, playerId, (p) => ({ progress: touch(p, now) }));
};
