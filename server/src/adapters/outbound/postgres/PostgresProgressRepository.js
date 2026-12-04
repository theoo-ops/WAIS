import { ALL_BADGES, ConcurrencyError, PLACE_ORDER } from '@wais/core';
import { inTransaction, isUuid } from './pool.js';

const toMs = (d) => (d ? d.getTime() : null);
const toDate = (ms) => (ms == null ? null : new Date(ms));

/**
 * ProgressRepository on Postgres. save() writes the whole aggregate (progress row, place rows, badges) in one
 * transaction, guarded by optimistic concurrency on progress.version.
 */
export class PostgresProgressRepository {
  /** @param {import('pg').Pool} pool */
  constructor(pool) { this.pool = pool; }

  async findByPlayerId(playerId) {
    if (!isUuid(playerId)) return null;
    const { rows } = await this.pool.query(
      `SELECT player_id, wallet, xp, trip_budget, week_budget, villain, broke_seen, last_played, caught, wants, envelopes, version
         FROM progress WHERE player_id = $1`,
      [playerId],
    );
    if (!rows.length) return null;
    const [r] = rows;
    const [places, badges] = await Promise.all([
      this.pool.query('SELECT place_id, unlocked, completed, stars FROM place_progress WHERE player_id = $1', [playerId]),
      // in the order earned; badges earned in the same save keep chapter order
      this.pool.query('SELECT badge FROM player_badges WHERE player_id = $1 ORDER BY earned_at, array_position($2::text[], badge)', [playerId, ALL_BADGES]),
    ]);
    const ordered = places.rows.sort((a, b) => PLACE_ORDER.indexOf(a.place_id) - PLACE_ORDER.indexOf(b.place_id));
    return {
      playerId: r.player_id,
      version: r.version,
      wallet: r.wallet,
      xp: r.xp,
      tripBudget: r.trip_budget,
      weekBudget: r.week_budget,
      villain: r.villain,
      brokeSeen: r.broke_seen,
      lastPlayed: toMs(r.last_played),
      caught: r.caught,
      wants: r.wants,
      envelopes: r.envelopes,
      stars: Object.fromEntries(ordered.filter((p) => p.stars !== null).map((p) => [p.place_id, p.stars])),
      unlocked: ordered.filter((p) => p.unlocked).map((p) => p.place_id),
      completed: ordered.filter((p) => p.completed).map((p) => p.place_id),
      badges: badges.rows.map((b) => b.badge),
    };
  }

  async save(p) {
    return inTransaction(this.pool, async (db) => {
      const values = [
        p.playerId, p.wallet, p.xp, p.tripBudget, p.weekBudget, p.villain, p.brokeSeen, toDate(p.lastPlayed),
        JSON.stringify(p.caught), JSON.stringify(p.wants), JSON.stringify(p.envelopes),
      ];
      const written = p.version === 0
        ? await db.query(
          `INSERT INTO progress (player_id, wallet, xp, trip_budget, week_budget, villain, broke_seen, last_played, caught, wants, envelopes, version)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 1)
           ON CONFLICT (player_id) DO NOTHING
           RETURNING version`,
          values,
        )
        : await db.query(
          `UPDATE progress
              SET wallet = $2, xp = $3, trip_budget = $4, week_budget = $5, villain = $6, broke_seen = $7, last_played = $8,
                  caught = $9, wants = $10, envelopes = $11, version = version + 1
            WHERE player_id = $1 AND version = $12
           RETURNING version`,
          [...values, p.version],
        );
      if (written.rowCount !== 1) throw new ConcurrencyError();

      const places = PLACE_ORDER.filter((id) => p.unlocked.includes(id) || p.completed.includes(id) || id in p.stars);
      await db.query('DELETE FROM place_progress WHERE player_id = $1 AND NOT (place_id = ANY($2::text[]))', [p.playerId, places]);
      if (places.length) {
        await db.query(
          `INSERT INTO place_progress (player_id, place_id, unlocked, completed, stars)
           SELECT $1, t.place_id, t.unlocked, t.completed, t.stars
             FROM unnest($2::text[], $3::boolean[], $4::boolean[], $5::smallint[]) AS t (place_id, unlocked, completed, stars)
           ON CONFLICT (player_id, place_id)
           DO UPDATE SET unlocked = EXCLUDED.unlocked, completed = EXCLUDED.completed, stars = EXCLUDED.stars`,
          [
            p.playerId,
            places,
            places.map((id) => p.unlocked.includes(id)),
            places.map((id) => p.completed.includes(id)),
            places.map((id) => p.stars[id] ?? null),
          ],
        );
      }

      await db.query('DELETE FROM player_badges WHERE player_id = $1 AND NOT (badge = ANY($2::text[]))', [p.playerId, p.badges]);
      if (p.badges.length) {
        await db.query(
          `INSERT INTO player_badges (player_id, badge, earned_at)
           SELECT $1, b, clock_timestamp() FROM unnest($2::text[]) AS b
           ON CONFLICT (player_id, badge) DO NOTHING`,
          [p.playerId, p.badges],
        );
      }
      return { ...structuredClone(p), version: written.rows[0].version };
    });
  }
}
