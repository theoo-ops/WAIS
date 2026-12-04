import { applyResult } from '../../domain/results.js';
import { toProgressDTO, touch } from '../../domain/progress.js';
import { updateProgress } from './shared/load.js';

/**
 * SubmitResult for one place. The client sends the raw run only; the domain recomputes everything.
 * Resolves to { facts, progress }. Throws ValidationError, PlaceLockedError, InvariantError or NotFoundError.
 */
export const makeSubmitResult = (place) => (deps) => async (playerId, input) => {
  const now = deps.clock.now();
  const { player, progress, facts } = await updateProgress(deps, playerId, (p) => {
    const out = applyResult(p, place, input);
    return { progress: out.changed ? touch(out.progress, now) : out.progress, changed: out.changed, facts: out.facts };
  });
  return { facts, progress: toProgressDTO(player, progress) };
};
