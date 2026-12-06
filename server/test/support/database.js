/*
 * A Postgres for integration tests.
 *   TEST_DATABASE_URL set  -> that server (e.g. the docker-compose one). Its tables are TRUNCATEd between tests:
 *                             never point it at data you want to keep.
 *   otherwise              -> PGlite (Postgres compiled to WASM) behind its wire-protocol socket, so the real `pg`
 *                             driver, the real migrations and the real SQL all run without Docker.
 */
import { createPool, migrate } from '../../src/adapters/outbound/postgres/index.js';

export async function startTestDatabase() {
  let url = process.env.TEST_DATABASE_URL;
  let stopEngine = async () => {};
  if (!url) {
    const { PGlite } = await import('@electric-sql/pglite');
    const { PGLiteSocketServer } = await import('@electric-sql/pglite-socket');
    const db = await PGlite.create();
    const server = new PGLiteSocketServer({ db, port: 0, host: '127.0.0.1', maxConnections: 16 });
    await server.start();
    url = `postgres://postgres@${server.getServerConn()}/postgres?sslmode=disable`;
    stopEngine = async () => { await server.stop(); await db.close(); };
  }
  await migrate({ databaseUrl: url });
  // PGlite has one backend: its socket interleaves extended-protocol messages from parallel connections, so the
  // pool gets a single connection there. Use cases still race (load, then save later), so conflicts still happen.
  const pool = createPool({ connectionString: url, max: process.env.TEST_DATABASE_URL ? 4 : 1 });
  return {
    url,
    pool,
    engine: process.env.TEST_DATABASE_URL ? 'postgres' : 'pglite',
    async reset() {
      await pool.query('TRUNCATE player_badges, place_progress, progress, players');
    },
    async stop() {
      await pool.end();
      await stopEngine();
    },
  };
}
