/*
 * The composition root: the ONLY place that knows every adapter. It picks the outbound adapters (Postgres,
 * system clock, UUIDs), builds the core's use cases on them, and hands those to the inbound HTTP adapter.
 */
import { createUseCases } from '@wais/core';
import { createApp } from '../adapters/inbound/http/index.js';
import { PostgresPlayerRepository, PostgresProgressRepository, createPool, migrate } from '../adapters/outbound/postgres/index.js';
import { NodeTokenService, SystemClock, UuidGenerator } from '../adapters/outbound/system/index.js';

/**
 * @param {{ databaseUrl: string, corsOrigins: string[], migrateOnStart?: boolean, poolMax?: number, pool?: import('pg').Pool, log?: Console }} config
 */
export async function createContainer({ databaseUrl, corsOrigins, migrateOnStart = false, poolMax = 10, pool: given, log = console }) {
  if (migrateOnStart) await migrate({ databaseUrl });
  const pool = given ?? createPool({ connectionString: databaseUrl, max: poolMax });
  const useCases = createUseCases({
    players: new PostgresPlayerRepository(pool),
    progress: new PostgresProgressRepository(pool),
    clock: new SystemClock(),
    ids: new UuidGenerator(),
    tokens: new NodeTokenService(),
  });
  const health = async () => {
    try {
      await pool.query('SELECT 1');
      return { database: 'ok' };
    } catch {
      return { database: 'down' };
    }
  };
  const app = createApp({ useCases, corsOrigins, health, log });
  return { app, useCases, pool, close: () => (given ? Promise.resolve() : pool.end()) };
}
