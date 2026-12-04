/** PlayerRepository kept in a Map. Copies on the way in and out, like a real store. */
export class InMemoryPlayerRepository {
  #rows = new Map();

  async findById(id) {
    const row = this.#rows.get(id);
    return row ? structuredClone(row) : null;
  }

  async create(player) {
    if (this.#rows.has(player.id)) throw new Error(`player ${player.id} already exists`);
    this.#rows.set(player.id, structuredClone(player));
    return structuredClone(player);
  }
}
