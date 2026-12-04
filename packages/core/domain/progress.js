/*
 * GameProgress: the aggregate for one player's run through Brightville. Plain data plus pure functions,
 * so it serializes as-is (Postgres rows, localStorage, HTTP). Every change goes through these functions.
 */
import { ALL_BADGES } from './badges.js';
import { InvariantError } from './errors.js';
import { inPlaceOrder, isPlace } from './places.js';
import { EMPTY_CAUGHT, NEED_IDS, WANT_IDS } from './rules/grocery.js';
import { EMPTY_ENVELOPES, ENVELOPE_IDS } from './rules/home.js';
import { isInt, isPlainObject, uniq } from './validation.js';

/** Away this long, a returning player is greeted on the map. */
export const AWAY_MS = 24 * 60 * 60 * 1000;

/**
 * @typedef {object} GameProgress
 * @property {string} playerId
 * @property {number} version      0 until first saved; repositories bump it on every save
 * @property {number} wallet       integer pesos, never negative
 * @property {number} xp
 * @property {number|null} tripBudget
 * @property {number|null} weekBudget
 * @property {string|null} villain
 * @property {boolean} brokeSeen
 * @property {number|null} lastPlayed  ms timestamp
 * @property {Record<string, number>} caught
 * @property {string[]} wants
 * @property {Record<string, number>} envelopes
 * @property {Record<string, number>} stars  place -> 0..3 (a key exists once the place has a result)
 * @property {string[]} unlocked     a set, listed in unlock order
 * @property {string[]} completed    a set, listed in unlock order
 * @property {string[]} badges       a set, in the order earned
 */

/** @returns {GameProgress} */
export function blankProgress(playerId) {
  return {
    playerId,
    version: 0,
    wallet: 500, // ₱500 job advance from the prologue
    xp: 0,
    tripBudget: null,
    weekBudget: null,
    villain: null,
    brokeSeen: false,
    lastPlayed: null,
    caught: { ...EMPTY_CAUGHT },
    wants: [],
    envelopes: { ...EMPTY_ENVELOPES },
    stars: {},
    unlocked: ['grocery'],
    completed: [],
    badges: [],
  };
}

export const addTo = (list, id) => (list.includes(id) ? list : [...list, id]);

/** The best of the old and new stars for a place (stars never go down). */
export const withBestStars = (p, place, stars) => ({ ...p.stars, [place]: Math.max(p.stars[place] || 0, stars) });

export const touch = (p, now) => ({ ...p, lastPlayed: now });

/** The out-of-money map event: three results of exactly 1 star, until dismissed. */
export const isBroke = (g) => !g.brokeSeen && Object.values(g.stars || {}).filter((s) => s === 1).length >= 3;

export const dismissBroke = (p) => ({ ...p, brokeSeen: true });

export const isWelcomeBack = (p, now) => p.lastPlayed != null && now - p.lastPlayed >= AWAY_MS;

/**
 * Throws an InvariantError unless the aggregate is in a state the game allows. `before` (optional) is the
 * previous state, for the rules about change: stars never decrease and sets never lose members.
 */
export function checkInvariants(p, before) {
  const fail = (message, field) => { throw new InvariantError(message, { field }); };
  if (!isInt(p.wallet, 0)) fail('wallet must be a whole, non-negative number of pesos', 'wallet');
  if (!isInt(p.xp, 0)) fail('xp must be a non-negative integer', 'xp');
  for (const k of ['tripBudget', 'weekBudget']) if (p[k] !== null && !isInt(p[k], 0)) fail(`${k} must be null or a non-negative integer`, k);
  if (!isPlainObject(p.stars) || !Object.entries(p.stars).every(([k, v]) => isPlace(k) && isInt(v, 0, 3))) fail('stars must be 0 to 3 per known place', 'stars');
  for (const k of ['unlocked', 'completed']) {
    if (!Array.isArray(p[k]) || !uniq(p[k]) || !p[k].every(isPlace)) fail(`${k} must be a set of known places`, k);
  }
  if (!p.completed.every((id) => p.unlocked.includes(id))) fail('a completed place must be unlocked', 'completed');
  if (!Array.isArray(p.badges) || !uniq(p.badges) || !p.badges.every((b) => ALL_BADGES.includes(b))) fail('badges must be a set of known badges', 'badges');
  if (!isPlainObject(p.caught) || !NEED_IDS.every((id) => isInt(p.caught[id], 0))) fail('caught must count each need', 'caught');
  if (!Array.isArray(p.wants) || !p.wants.every((id) => WANT_IDS.includes(id))) fail('wants must be known want ids', 'wants');
  if (!isPlainObject(p.envelopes) || !ENVELOPE_IDS.every((id) => isInt(p.envelopes[id], 0))) fail('envelopes must be non-negative integers', 'envelopes');
  if (before) {
    for (const [place, s] of Object.entries(before.stars)) if ((p.stars[place] ?? -1) < s) fail(`stars for ${place} cannot decrease`, 'stars');
    for (const k of ['unlocked', 'completed', 'badges']) if (!before[k].every((x) => p[k].includes(x))) fail(`${k} cannot lose members`, k);
    if (p.xp < before.xp) fail('xp cannot decrease', 'xp');
  }
  return p;
}

/**
 * The progress DTO: shaped exactly like the client's `game` object (so TownMap, Bag and FinalStats work
 * unchanged), plus `brokeEvent`, computed here.
 */
export function toProgressDTO(player, p) {
  const stars = Object.fromEntries(inPlaceOrder(Object.keys(p.stars)).map((k) => [k, p.stars[k]]));
  return {
    player: { name: player?.name ?? '', avatar: player?.avatar ?? null },
    xp: p.xp,
    wallet: p.wallet,
    stars,
    caught: { ...p.caught },
    wants: [...p.wants],
    badges: [...p.badges],
    unlocked: inPlaceOrder(p.unlocked),
    completed: inPlaceOrder(p.completed),
    tripBudget: p.tripBudget,
    weekBudget: p.weekBudget,
    envelopes: { ...p.envelopes },
    villain: p.villain,
    brokeSeen: p.brokeSeen,
    lastPlayed: p.lastPlayed,
    brokeEvent: isBroke(p),
  };
}

/** The other way round, for a client that keeps the DTO and wants to run the rules locally. */
export function progressFromDTO(dto, playerId = null, version = 0) {
  const b = blankProgress(playerId);
  return {
    ...b,
    version,
    wallet: dto.wallet ?? b.wallet,
    xp: dto.xp ?? b.xp,
    tripBudget: dto.tripBudget ?? null,
    weekBudget: dto.weekBudget ?? null,
    villain: dto.villain ?? null,
    brokeSeen: Boolean(dto.brokeSeen),
    lastPlayed: dto.lastPlayed ?? null,
    caught: { ...b.caught, ...dto.caught },
    wants: [...(dto.wants ?? [])],
    envelopes: { ...b.envelopes, ...dto.envelopes },
    stars: { ...(dto.stars ?? {}) },
    unlocked: [...(dto.unlocked ?? b.unlocked)],
    completed: [...(dto.completed ?? [])],
    badges: [...(dto.badges ?? [])],
  };
}
