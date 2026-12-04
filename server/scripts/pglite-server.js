/*
 * Dev-only fallback when Docker is not available: serves PGlite (Postgres compiled to WASM) on the Postgres wire
 * protocol, with its data in .pglite/ (git-ignored). PGlite has a single backend, so run the API with
 * DATABASE_POOL_MAX=1 against it. For anything beyond trying the game locally, use docker compose.
 */
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const port = Number(process.env.PGLITE_PORT ?? 5432);
const db = await PGlite.create({ dataDir: new URL('../../.pglite/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1') });
const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1', maxConnections: 16 });
await server.start();
console.log(`PGlite listening on postgres://postgres@127.0.0.1:${port}/postgres (data in .pglite/). Ctrl+C to stop.`);
const stop = async () => { await server.stop(); await db.close(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
