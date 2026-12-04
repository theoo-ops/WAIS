/**
 * Outbound port: where GameProgress aggregates are kept.
 *
 * @typedef {import('../../../domain/progress.js').GameProgress} GameProgress
 *
 * @typedef {object} ProgressRepository
 * @property {(playerId: string) => Promise<GameProgress|null>} findByPlayerId
 *   The player's progress, or null if there is none.
 * @property {(progress: GameProgress) => Promise<GameProgress>} save
 *   Writes the whole aggregate atomically. `version` 0 means "new": insert it. Otherwise update only if the
 *   stored version still equals `progress.version`, else throw ConcurrencyError. Resolves to the saved
 *   aggregate with `version` incremented by one.
 */
export const PROGRESS_REPOSITORY = Object.freeze({ name: 'ProgressRepository', methods: ['findByPlayerId', 'save'] });
