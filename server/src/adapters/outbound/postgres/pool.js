import pg from 'pg';

/**
 * The pg connection pool. All SQL in this adapter is parameterized.
 * @param {{ connectionString: string, max?: number }} options
 */
export function createPool({ connectionString, max = 10 }) {
  // idle connections close after 10 s, so short-lived serverless instances do not hold them open
  const pool = new pg.Pool({ connectionString, max, idleTimeoutMillis: 10_000 });
  // An idle client erroring (e.g. the database restarted) must not crash the process; the next query reconnects.
  pool.on('error', () => {});
  return pool;
}

/** Runs `work(client)` inside BEGIN / COMMIT, rolling back on any error. */
export async function inTransaction(pool, work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Anything that is not a UUID cannot be a stored id (and would make Postgres raise instead of finding nothing). */
export const isUuid = (id) => typeof id === 'string' && UUID.test(id);
