import { createContainer } from './config/container.js';
import { loadDotEnv } from './config/dotenv.js';
import { loadConfig } from './config/env.js';

async function main() {
  loadDotEnv();
  const config = loadConfig();
  const { app, close } = await createContainer(config);
  const server = app.listen(config.port, () => {
    console.log(`WAIS API listening on http://localhost:${config.port} (CORS: ${config.corsOrigins.join(', ')})`);
  });
  const shutdown = (signal) => {
    console.log(`${signal}: shutting down`);
    server.close(() => close().finally(() => process.exit(0)));
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error(err.message);
  if (/ECONNREFUSED|ENOTFOUND|getaddrinfo/.test(String(err.message) + String(err.code))) {
    console.error('Cannot reach PostgreSQL. Is it running? Try: docker compose up -d');
  }
  process.exit(1);
});
