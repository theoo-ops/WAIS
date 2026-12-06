import { isUuid } from './pool.js';

/** PlayerRepository on Postgres. @implements {import('@wais/core').PLAYER_REPOSITORY} */
export class PostgresPlayerRepository {
  /** @param {import('pg').Pool} pool */
  constructor(pool) { this.pool = pool; }

  async findById(id) {
    if (!isUuid(id)) return null;
    const { rows } = await this.pool.query('SELECT id, name, avatar, created_at, token_hash FROM players WHERE id = $1', [id]);
    if (!rows.length) return null;
    const [r] = rows;
    return { id: r.id, name: r.name, avatar: r.avatar, createdAt: r.created_at.getTime(), tokenHash: r.token_hash };
  }

  async create(player) {
    await this.pool.query('INSERT INTO players (id, name, avatar, created_at, token_hash) VALUES ($1, $2, $3, $4, $5)', [
      player.id, player.name, player.avatar, new Date(player.createdAt), player.tokenHash ?? null,
    ]);
    return { ...player };
  }

  /** Only while the player has none: a token, once claimed, is never replaced. */
  async setTokenHash(id, tokenHash) {
    if (!isUuid(id)) return;
    await this.pool.query('UPDATE players SET token_hash = $2 WHERE id = $1 AND token_hash IS NULL', [id, tokenHash]);
  }
}
