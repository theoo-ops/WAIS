/*
 * The client's composition root: the only file that picks a ProgressGateway adapter and wires it into the store.
 *   VITE_GATEWAY=http  (default) -> the Express API at VITE_API_URL
 *   VITE_GATEWAY=local           -> @wais/core in this browser, on localStorage (`npm run dev:local`)
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { createHttpProgressGateway } from './adapters/HttpProgressGateway.js';
import { createLocalProgressGateway } from './adapters/LocalProgressGateway.js';
import { createGameStore } from './store/createGameStore.js';
import { createMusic } from './audio/createMusic.js';
import './index.css';

let gateway = import.meta.env.VITE_GATEWAY === 'local'
  ? createLocalProgressGateway()
  : createHttpProgressGateway({ baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3001' });
let storage = globalThis.localStorage;
let devScreen = null;
let DevToggle = null;

// DEV ONLY: /break-ui worst-case data (?data=...). Never in production builds; never touches the real save.
if (import.meta.env.DEV && new URLSearchParams(location.search).has('data')) {
  const [{ devFixture }, toggle] = await Promise.all([import('./dev/worstCase.js'), import('./dev/DevDataToggle.jsx')]);
  ({ gateway, storage, screen: devScreen } = devFixture(new URLSearchParams(location.search)));
  DevToggle = toggle.default;
}

const store = createGameStore({ gateway, storage });
store.init();

// Background music: browsers allow sound only after the player interacts, so start on the first click or key.
const music = createMusic();
const unlockMusic = () => {
  music.unlock();
  removeEventListener('pointerdown', unlockMusic);
  removeEventListener('keydown', unlockMusic);
};
addEventListener('pointerdown', unlockMusic);
addEventListener('keydown', unlockMusic);
document.addEventListener('visibilitychange', () => music.setHidden(document.hidden));

// Stamp the time the player leaves (sendBeacon to /seen), so a long session counts from its end.
addEventListener('pagehide', () => store.markSeen());
// Send anything that waited while the network was down.
addEventListener('online', () => store.retry());

createRoot(document.getElementById('root')).render(
  <>
    <App store={store} music={music} initialScreen={devScreen ?? 'start'} />
    {DevToggle && <DevToggle />}
  </>,
);
