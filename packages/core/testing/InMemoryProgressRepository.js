import { ConcurrencyError } from '../domain/errors.js';

/** ProgressRepository kept in a Map, with the same optimistic-concurrency rule as the Postgres adapter. */
export class InMemoryProgressRepository {
  #rows = new Map();

  async findByPlayerId(playerId) {
    const row = this.#rows.get(playerId);
    return row ? structuredClone(row) : null;
  }

  async save(progress) {
    const stored = this.#rows.get(progress.playerId);
    if (progress.version === 0 ? stored : stored?.version !== progress.version) throw new ConcurrencyError();
    const saved = { ...structuredClone(progress), version: progress.version + 1 };
    this.#rows.set(progress.playerId, saved);
    return structuredClone(saved);
  }
}
