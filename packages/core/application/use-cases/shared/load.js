import { ConcurrencyError, NotFoundError } from '../../../domain/errors.js';

/** Loads the player and their progress, or throws NotFoundError. */
export async function loadPlayerProgress({ players, progress }, playerId) {
  const [player, current] = await Promise.all([players.findById(playerId), progress.findByPlayerId(playerId)]);
  if (!player || !current) throw new NotFoundError();
  return { player, progress: current };
}

const ATTEMPTS = 3;

/**
 * Load, change, save, with a retry when another request saved first (optimistic concurrency).
 * `change(progress, player)` returns { progress, changed = true, ...extra }; it is re-run on fresh data after a conflict.
 */
export async function updateProgress(deps, playerId, change) {
  for (let attempt = 1; ; attempt++) {
    const loaded = await loadPlayerProgress(deps, playerId);
    const { progress: next, changed = true, ...extra } = change(loaded.progress, loaded.player);
    try {
      const saved = changed ? await deps.progress.save(next) : loaded.progress;
      return { player: loaded.player, progress: saved, ...extra };
    } catch (err) {
      if (!(err instanceof ConcurrencyError) || attempt >= ATTEMPTS) throw err;
    }
  }
}
