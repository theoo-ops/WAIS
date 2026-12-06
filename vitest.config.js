import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'core', root: './packages/core', environment: 'node', include: ['**/*.test.js'] } },
      { test: { name: 'server', root: './server', environment: 'node', include: ['**/*.test.js'], testTimeout: 30000, hookTimeout: 60000, fileParallelism: false } },
      { test: { name: 'client', root: './client', environment: 'node', include: ['**/*.test.js'] } },
    ],
  },
});
