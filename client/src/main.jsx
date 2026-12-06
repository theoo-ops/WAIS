/*
 * The client's composition root: the only file that picks a ProgressGateway adapter and wires it into the store.
 *   VITE_GATEWAY=http  (default) -> the Express API at VITE_API_URL (same origin /api when deployed)
 *   VITE_GATEWAY=local           -> @wais/core in this browser, on localStorage (`npm run dev:local`)
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { createHttpProgressGateway } from './adapters/HttpProgressGateway.js';
import { createLocalProgressGateway } from './adapters/LocalProgressGateway.js';
import { createGameStore } from './store/createGameStore.js';
import { createAudio } from './audio/createAudio.js';
import './index.css';

// Where the API is: VITE_API_URL if set; otherwise the dev API locally, and the same origin (/api) when deployed
// (on Vercel the API is a function on the game's own domain).
const apiUrl = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:3001' : '');
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/;
// Safety net: a deployed page can never reach an API on "localhost" (that is the visitor's own computer), so
// rather than a permanent offline notice it falls back to playing in this browser.
const unreachableApi = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/i.test(apiUrl) && !LOCAL_HOST.test(location.hostname);
if (unreachableApi) console.warn(`[wais] ${apiUrl} cannot be reached from ${location.host}; saving in this browser instead. Set VITE_API_URL or leave it unset to use /api.`);

let gateway = import.meta.env.VITE_GATEWAY === 'local' || unreachableApi
  ? createLocalProgressGateway()
  : createHttpProgressGateway({ baseUrl: apiUrl });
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

// Audio: browsers allow sound only after the player interacts, so it unlocks on the first click or key.
// (Registered before the press listener, so the very first press is heard too.)
const audio = createAudio({
  // recorded sounds served from client/public/audio (credits in CREDITS.md there)
  samples: { bark: `${import.meta.env.BASE_URL}audio/dog-bark.wav`, cheer: `${import.meta.env.BASE_URL}audio/applause.ogg` },
});
const unlockAudio = () => {
  audio.unlock();
  removeEventListener('pointerdown', unlockAudio, true);
  removeEventListener('keydown', unlockAudio, true);
};
addEventListener('pointerdown', unlockAudio, true);
addEventListener('keydown', unlockAudio, true);
document.addEventListener('visibilitychange', () => audio.setHidden(document.hidden));

// Press sounds for every button in the game, from one delegated listener: no screen needs to know.
// Buttons marked data-own-sound (answers, red flags, paying) skip it: their result plays its own sound.
// Pointer presses sound on pointerdown (immediate); keyboard presses only for Enter/Space on a focused control,
// so game keys (arrows, S/U, Escape) stay silent.
const PRESSABLE = 'button:not(:disabled), [role="button"]:not([aria-disabled="true"]), [role="switch"], a[href]';
addEventListener('pointerdown', (e) => {
  if (e.button === 0 && e.target instanceof Element && e.target.closest(PRESSABLE) && !e.target.closest('[data-own-sound]')) audio.press();
}, true);
addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && e.target instanceof Element && e.target.matches(PRESSABLE) && !e.target.closest('[data-own-sound]')) audio.press();
}, true);

// Stamp the time the player leaves (sendBeacon to /seen), so a long session counts from its end.
addEventListener('pagehide', () => store.markSeen());
// Send anything that waited while the network was down.
addEventListener('online', () => store.retry());

createRoot(document.getElementById('root')).render(
  <>
    <App store={store} audio={audio} initialScreen={devScreen ?? 'start'} />
    {DevToggle && <DevToggle />}
  </>,
);
