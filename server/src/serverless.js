/*
 * Serverless entry point (Vercel Functions), the counterpart of main.js. There is no listen(): the platform calls
 * handler(req, res) per request. The container (pool + use cases + Express app) is built on the first request
 * and reused while the instance stays warm. Migrations do not run here; the deploy build runs them once.
 */
import { createContainer } from './config/container.js';
import { loadConfig } from './config/env.js';

let ready = null;

function container() {
  if (!ready) {
    const config = loadConfig();
    ready = createContainer({
      ...config,
      migrateOnStart: false,
      // small pools: many short-lived instances share the database (use a pooled connection string)
      poolMax: Number(process.env.DATABASE_POOL_MAX ?? 3),
    }).catch((err) => {
      ready = null; // let the next request try again instead of caching the failure
      throw err;
    });
  }
  return ready;
}

/** Vercel calls this for every /api request (vercel.json rewrites /api/* to it). */
export default async function handler(req, res) {
  try {
    const { app } = await container();
    return app(req, res);
  } catch (err) {
    console.error(`[api] could not start: ${err.message}`);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: { code: 'UNAVAILABLE', message: 'The server is not configured yet' } }));
    return undefined;
  }
}
