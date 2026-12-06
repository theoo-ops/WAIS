/** PlayerRepository kept in a Map. Copies on the way in and out, like a real store. */
export class InMemoryPlayerRepository {
  #rows = new Map();

  async findById(id) {
    const row = this.#rows.get(id);
    return row ? structuredClone(row) : null;
  }

  async create(player) {
    if (this.#rows.has(player.id)) throw new Error(`player ${player.id} already exists`);
    this.#rows.set(player.id, structuredClone({ tokenHash: null, ...player }));
    return structuredClone(player);
  }

  async setTokenHash(id, tokenHash) {
    const row = this.#rows.get(id);
    if (row && !row.tokenHash) this.#rows.set(id, { ...row, tokenHash });
  }
}
