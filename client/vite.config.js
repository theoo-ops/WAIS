import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Reads VITE_* from the repository root's .env (shared with the API). `--mode offline` forces the localStorage
// gateway, so `npm run dev:local` needs no server and no database.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  envDir: '..',
  define: mode === 'offline' ? { 'import.meta.env.VITE_GATEWAY': JSON.stringify('local') } : {},
}));
