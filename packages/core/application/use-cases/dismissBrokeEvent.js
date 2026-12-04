import { dismissBroke, toProgressDTO, touch } from '../../domain/progress.js';
import { updateProgress } from './shared/load.js';

/** DismissBrokeEvent: the out-of-money map event was shown; it never comes back. */
export const makeDismissBrokeEvent = (deps) => async (playerId) => {
  const now = deps.clock.now();
  const { player, progress } = await updateProgress(deps, playerId, (p) => ({ progress: touch(dismissBroke(p), now) }));
  return toProgressDTO(player, progress);
};
