import { isWelcomeBack, toProgressDTO, touch } from '../../domain/progress.js';
import { updateProgress } from './shared/load.js';

/**
 * StartSession: the player opens the game. welcomeBack is decided BEFORE lastPlayed is stamped:
 * true when they were away 24 hours or more. A player made before tokens existed gets its token here (once).
 */
export const makeStartSession = (deps) => async (playerId) => {
  const now = deps.clock.now();
  const { player, progress, welcomeBack } = await updateProgress(deps, playerId, (p, pl) => ({
    progress: touch(p, now),
    welcomeBack: Boolean(pl.name) && isWelcomeBack(p, now),
  }));
  let token = null;
  if (deps.tokens && !player.tokenHash) {
    const issued = await deps.tokens.issue();
    await deps.players.setTokenHash(player.id, issued.hash);
    token = issued.token;
  }
  return { progress: toProgressDTO(player, progress), welcomeBack, token };
};
