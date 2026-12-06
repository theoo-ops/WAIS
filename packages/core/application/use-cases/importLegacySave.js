import { progressFromLegacySave } from '../../domain/legacySave.js';
import { createPlayer } from '../../domain/player.js';
import { toProgressDTO } from '../../domain/progress.js';

/**
 * ImportLegacySave: turns a pre-backend browser save ("wais-save-v1") into a new player. Runs the old
 * migrate(), validates every field and stores the result. The save's own lastPlayed is kept, so the
 * welcome-back greeting still works on the first session. Like CreatePlayer, it returns the new player's token.
 */
export const makeImportLegacySave = ({ players, progress, clock, ids, tokens }) => async (saved) => {
  const id = ids.newId();
  const parsed = progressFromLegacySave(saved, id);
  const issued = tokens ? await tokens.issue() : null;
  const player = createPlayer({ id, ...parsed.player, createdAt: clock.now(), tokenHash: issued?.hash ?? null });
  await players.create(player);
  const stored = await progress.save(parsed.progress);
  return { player: { id, name: player.name, avatar: player.avatar }, progress: toProgressDTO(player, stored), token: issued?.token ?? null };
};
