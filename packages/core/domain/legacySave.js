/*
 * Importing a browser save from before the backend existed (localStorage key "wais-save-v1").
 * Runs the same migrate() the client always ran, then validates every field before it becomes a GameProgress.
 */
import { ALL_BADGES } from './badges.js';
import { ValidationError } from './errors.js';
import { isPlace } from './places.js';
import { blankProgress, checkInvariants } from './progress.js';
import { validateAvatar, validateName } from './player.js';
import { EMPTY_CAUGHT, MAX_DROPS, NEED_BY_ID, NEED_IDS, WANT_IDS } from './rules/grocery.js';
import { EMPTY_ENVELOPES, ENVELOPE_IDS } from './rules/home.js';
import { VILLAIN } from './rules/cafe.js';
import { check, checkIntRecord, isInt, isPlainObject, uniq } from './validation.js';

/** What the client's BLANK game looked like (the defaults migrate() fills in). */
export const LEGACY_BLANK = Object.freeze({
  player: { name: '', avatar: null },
  xp: 0,
  wallet: 500,
  stars: {},
  caught: EMPTY_CAUGHT,
  wants: [],
  badges: [],
  unlocked: ['grocery'],
  completed: [],
  tripBudget: null,
  weekBudget: null,
  envelopes: EMPTY_ENVELOPES,
  villain: null,
  brokeSeen: false,
  lastPlayed: null,
});

/** Older saves predate `completed` and unlocked Town Hall after Chapter 1; map them onto the new progression. */
export function migrate(saved) {
  const g = { ...LEGACY_BLANK, ...saved };
  if (!saved.completed) {
    const done = Boolean(saved.stars?.grocery);
    g.completed = done ? ['grocery'] : [];
    g.unlocked = done ? ['grocery', 'home'] : ['grocery'];
  }
  return g;
}

const nullableInt = (v) => v === null || isInt(v, 0);

/**
 * Migrates and validates a legacy save. Returns { player: { name, avatar }, progress } or throws a ValidationError.
 * @param {unknown} saved  the parsed JSON of "wais-save-v1"
 * @param {string} playerId  the id the new player will get
 */
export function progressFromLegacySave(saved, playerId) {
  check(isPlainObject(saved), 'save', 'the save must be an object');
  const g = migrate(saved);
  check(isPlainObject(g.player), 'player', 'the save has no player');
  const name = validateName(g.player.name);
  const avatar = validateAvatar(g.player.avatar);
  check(isInt(g.xp, 0, 1_000_000), 'xp', 'xp must be a non-negative integer');
  check(isInt(g.wallet, 0, 1_000_000), 'wallet', 'wallet must be a non-negative integer');
  check(isPlainObject(g.stars) && Object.entries(g.stars).every(([k, v]) => isPlace(k) && isInt(v, 0, 3)), 'stars', 'stars must be 0 to 3 per known place');
  checkIntRecord(g.caught, NEED_IDS, 'caught', 0, (id) => NEED_BY_ID[id].need);
  check(Array.isArray(g.wants) && g.wants.length <= MAX_DROPS && g.wants.every((id) => WANT_IDS.includes(id)), 'wants', 'wants must be known want ids');
  check(Array.isArray(g.badges) && uniq(g.badges) && g.badges.every((b) => ALL_BADGES.includes(b)), 'badges', 'badges must be known badges');
  for (const k of ['unlocked', 'completed']) check(Array.isArray(g[k]) && uniq(g[k]) && g[k].every(isPlace), k, `${k} must be a set of known places`);
  check(g.unlocked.includes('grocery'), 'unlocked', 'the grocery is always unlocked');
  check(nullableInt(g.tripBudget), 'tripBudget', 'tripBudget must be null or a non-negative integer');
  check(nullableInt(g.weekBudget), 'weekBudget', 'weekBudget must be null or a non-negative integer');
  checkIntRecord(g.envelopes, ENVELOPE_IDS, 'envelopes', 0, 1_000_000);
  check(g.villain === null || g.villain === VILLAIN, 'villain', 'villain must be null or Mr. Phish');
  check(typeof g.brokeSeen === 'boolean', 'brokeSeen', 'brokeSeen must be a boolean');
  check(g.lastPlayed === null || isInt(g.lastPlayed, 0), 'lastPlayed', 'lastPlayed must be null or a timestamp');

  const progress = {
    ...blankProgress(playerId),
    wallet: g.wallet,
    xp: g.xp,
    tripBudget: g.tripBudget,
    weekBudget: g.weekBudget,
    villain: g.villain,
    brokeSeen: g.brokeSeen,
    lastPlayed: g.lastPlayed,
    caught: { ...g.caught },
    wants: [...g.wants],
    envelopes: { ...g.envelopes },
    stars: { ...g.stars },
    unlocked: [...g.unlocked],
    completed: [...g.completed],
    badges: [...g.badges],
  };
  try {
    checkInvariants(progress);
  } catch (err) {
    throw new ValidationError(`the save is inconsistent: ${err.message}`, err.details);
  }
  return { player: { name, avatar }, progress };
}
