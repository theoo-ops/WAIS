import { isUuid } from './pool.js';

/** PlayerRepository on Postgres. @implements {import('@wais/core').PLAYER_REPOSITORY} */
export class PostgresPlayerRepository {
  /** @param {import('pg').Pool} pool */
  constructor(pool) { this.pool = pool; }

  async findById(id) {
    if (!isUuid(id)) return null;
    const { rows } = await this.pool.query('SELECT id, name, avatar, created_at FROM players WHERE id = $1', [id]);
    if (!rows.length) return null;
    const [r] = rows;
    return { id: r.id, name: r.name, avatar: r.avatar, createdAt: r.created_at.getTime() };
  }

  async create(player) {
    await this.pool.query('INSERT INTO players (id, name, avatar, created_at) VALUES ($1, $2, $3, $4)', [
      player.id, player.name, player.avatar, new Date(player.createdAt),
    ]);
    return { ...player };
  }
}
