import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { runner } from 'node-pg-migrate';

export const MIGRATIONS_DIR = fileURLToPath(new URL('./migrations', import.meta.url));

/**
 * Applies the SQL migrations (node-pg-migrate, plain .sql files).
 * @param {{ databaseUrl?: string, dbClient?: import('pg').ClientBase, direction?: 'up'|'down', log?: (msg: string) => void }} options
 */
export async function migrate({ databaseUrl, dbClient, direction = 'up', log = () => {} }) {
  return runner({
    ...(dbClient ? { dbClient } : { databaseUrl }),
    dir: MIGRATIONS_DIR,
    direction,
    count: direction === 'up' ? Infinity : 1,
    migrationsTable: 'pgmigrations',
    log,
    noLock: false,
  });
}

// `npm run db:migrate [-- down]`
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const envFile = fileURLToPath(new URL('../../../../../.env', import.meta.url));
  try { process.loadEnvFile(envFile); } catch { /* no .env: use the real environment */ }
  // Hosted Postgres (Neon via Vercel) also provides a direct, unpooled URL; migrations need a session for their lock.
  const databaseUrl = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL is not set (add it to .env, see Setup in the README, or connect a database in Vercel)');
    process.exit(1);
  }
  const direction = process.argv[2] === 'down' ? 'down' : 'up';
  migrate({ databaseUrl, direction, log: (m) => console.log(m) })
    .then((ran) => console.log(`migrations ${direction}: ${ran.length ? ran.map((m) => m.name).join(', ') : 'nothing to do'}`))
    .catch((err) => { console.error(err.message); process.exit(1); });
}
