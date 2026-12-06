/*
 * DEV ONLY (imported behind import.meta.env.DEV in main.jsx, so it is tree-shaken out of production builds).
 * /break-ui worst-case fixtures. They enter at the data boundary: a seeded store cache and a stub gateway.
 *   ?data=<name key>&screen=<screen>&scene=<done|welcome|broke>&sync=<offline|error>&legacy=1
 */
import { GatewayError } from '../ports/ProgressGateway.js';
import { createLocalProgressGateway } from '../adapters/LocalProgressGateway.js';
import { BLANK } from '../game/outcomes.js';
import { CACHE_KEY, LEGACY_KEY } from '../store/createGameStore.js';

/** Every name is one a real player can enter: at most 14 UTF-16 units, the limit everywhere. */
export const NAMES = {
  demo: 'Ana',
  one: 'J',
  wide: 'WWWWWWWWWWWWWW',
  nospace: 'Bartholomewski',
  emoji: '😀😀😀😀😀😀😀',
  accents: 'Nguyễn Thị Ánh',
  cjk: '李小龍',
  arabic: 'محمد علي',
  cyrillic: 'Ангелина Ивано',
};

export const SCREENS = ['character', 'prologue', 'map', 'deal', 'chat', 'safe', 'payslip', 'finale', 'celebrate', 'finalStats', 'certificate', 'start'];
export const SCENES = ['done', 'welcome', 'broke'];

const ALL = ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'];
const BADGES = ['Smart Shopper', 'Budget Master', 'Phish Spotter', 'Scam Buster', 'Smart Saver', 'Secure Account', 'Tax Aware', 'Bookkeeper'];

function memoryStorage(seed = {}) {
  const m = new Map(Object.entries(seed));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } };
}

export function devFixture(params) {
  const key = params.get('data');
  if (!key) return null;
  const name = NAMES[key] ?? key.slice(0, 14);
  const scene = params.get('scene') ?? 'done';
  const avatar = params.get('avatar') === 'boy' ? 'boy' : 'girl';
  const day = 86_400_000;
  let game = {
    ...BLANK, player: { name, avatar }, xp: 330, wallet: 116, lastPlayed: Date.now(),
    stars: Object.fromEntries(ALL.map((id) => [id, 3])), unlocked: ALL, completed: ALL, badges: BADGES, villain: 'Mr. Phish', brokeEvent: false,
  };
  if (scene === 'welcome') game = { ...game, lastPlayed: Date.now() - 3 * day, completed: ['grocery', 'home'], unlocked: ['grocery', 'home', 'cafe'] };
  if (scene === 'broke') game = { ...game, stars: { grocery: 1, home: 1, cafe: 1 }, completed: ['grocery', 'home', 'cafe'], unlocked: ['grocery', 'home', 'cafe', 'mall'], brokeEvent: true };

  const sync = params.get('sync');
  const outbox = sync ? [{ type: 'result', place: 'grocery', input: { caught: { rice: 1, eggs: 2, soap: 3, busfare: 2 }, wants: [] } }] : [];
  const seed = { [CACHE_KEY]: JSON.stringify({ playerId: '00000000-0000-4000-8000-000000000000', game, outbox }) };
  if (params.get('legacy')) {
    delete seed[CACHE_KEY];
    seed[LEGACY_KEY] = JSON.stringify({ player: { name, avatar }, xp: 40, wallet: 336, stars: { grocery: 3 }, completed: ['grocery'], unlocked: ['grocery', 'home'] });
  }
  const storage = memoryStorage(seed);

  const local = createLocalProgressGateway({ storage: memoryStorage() });
  const fail = (err) => async () => { throw err; };
  let gateway = local;
  if (sync === 'offline') gateway = Object.fromEntries(Object.keys(local).map((k) => [k, fail(new GatewayError('network', 'Cannot reach the server'))]));
  if (sync === 'error') gateway = Object.fromEntries(Object.keys(local).map((k) => [k, fail(new GatewayError('rejected', 'nope', { status: 422, code: 'INVALID_INPUT' }))]));
  gateway.markSeen = () => {};
  gateway.forgetPlayer = () => {};
  return { storage, gateway, screen: SCREENS.includes(params.get('screen')) ? params.get('screen') : 'map' };
}
