import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Loads the repository root's .env into process.env if it exists (real environment variables win). */
export function loadDotEnv() {
  const file = fileURLToPath(new URL('../../../.env', import.meta.url));
  if (existsSync(file)) process.loadEnvFile(file);
}
