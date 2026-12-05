/*
 * Applying a mini-game result to GameProgress. Clients send the raw run only; stars, XP, badges, wallet and
 * unlocks are always recomputed here. Each place validates its input, then applies the same rules the game
 * always had (see the characterization tests), including the known quirks.
 *
 * applyResult(progress, place, input) -> { progress, facts, changed }
 *   facts: what this run scored, for the Result screen (stars, xpGain, badge...) plus what the client's
 *          explanation text needs.
 *   changed: false when nothing is saved (the scam shop).
 */
import { PlaceLockedError, ValidationError } from './errors.js';
import { isPlace, nextPlace } from './places.js';
import { addTo, checkInvariants, withBestStars } from './progress.js';
import { check, checkIntRecord, isInt, isPlainObject, uniq } from './validation.js';
import { GROCERY_BADGE, MAX_DROPS, NEED_BY_ID, NEED_IDS, WANT_IDS, rateRun, tripCost, xpForStars } from './rules/grocery.js';
import { ENVELOPE_IDS, HOME_BADGE, WEEK, rateWeek, replayWeek, xpForWeek } from './rules/home.js';
import { CAFE_BADGE, FLAG_IDS, LINKS_SAFE, VILLAIN, rateCafe, xpForCafe } from './rules/cafe.js';
import { MALL_BADGE, MALL_XP, SHOPS } from './rules/mall.js';
import { BANK_BADGE, BANK_XP, SECURITY_BADGE, rateBank } from './rules/bank.js';
import { MAX_PAYSLIP_MISTAKES, PAYSLIP_BADGES, PAYSLIP_XP, ratePayslip } from './rules/townhall.js';

/** Chapter 2's week has been planned at least once: from then on the wallet is the envelopes' money. */
const weekPlanned = (p) => p.weekBudget !== null || p.completed.includes('home');

const unlock = (p, place) => {
  const next = nextPlace(place);
  return next ? addTo(p.unlocked, next) : p.unlocked;
};

/* ---------- input checks (also run in the browser by the local adapter) ---------- */

export function parseGroceryInput(input) {
  check(isPlainObject(input), 'body', 'grocery result must be an object');
  const { caught, wants } = input;
  checkIntRecord(caught, NEED_IDS, 'caught', 0, (id) => NEED_BY_ID[id].need);
  check(Array.isArray(wants) && wants.every((id) => WANT_IDS.includes(id)), 'wants', `wants must be a list of: ${WANT_IDS.join(', ')}`);
  const catches = NEED_IDS.reduce((n, id) => n + caught[id], 0) + wants.length;
  check(catches <= MAX_DROPS, 'caught', `a ${MAX_DROPS}-drop round cannot catch ${catches} items`);
  return { caught: { ...caught }, wants: [...wants] };
}

export function parseHomeInput(input) {
  check(isPlainObject(input), 'body', 'home result must be an object');
  const { start, choices } = input;
  checkIntRecord(start, ENVELOPE_IDS, 'start', 0, Number.MAX_SAFE_INTEGER);
  check(Array.isArray(choices) && choices.length === WEEK.length, 'choices', `choices must list one choice for each of the ${WEEK.length} days`);
  check(choices.every((c) => c === null || ENVELOPE_IDS.includes(c)), 'choices', 'each choice must be an envelope id or null');
  return { start: { ...start }, choices: [...choices] };
}

export function parseCafeInput(input) {
  check(isPlainObject(input), 'body', 'cafe result must be an object');
  const { flags, links } = input;
  check(Array.isArray(flags) && flags.every((f) => FLAG_IDS.includes(f)) && uniq(flags), 'flags', `flags must be distinct ids from: ${FLAG_IDS.join(', ')}`);
  check(Array.isArray(links) && links.length === LINKS_SAFE.length, 'links', `links must answer all ${LINKS_SAFE.length} links`);
  links.forEach((l, k) => {
    check(isPlainObject(l) && l.i === k && typeof l.saysSafe === 'boolean', `links.${k}`, `links[${k}] must be { i: ${k}, saysSafe: boolean }`);
  });
  return { flags: [...flags], links: links.map(({ i, saysSafe }) => ({ i, saysSafe })) };
}

export function parseMallInput(input) {
  check(isPlainObject(input) && SHOPS.includes(input.shop), 'shop', "shop must be 'A' or 'B'");
  return { shop: input.shop };
}

export function parseBankInput(input) {
  check(isPlainObject(input), 'body', 'bank result must be an object');
  check(typeof input.goalFirstTry === 'boolean', 'goalFirstTry', 'goalFirstTry must be a boolean');
  check(typeof input.securityFirstTry === 'boolean', 'securityFirstTry', 'securityFirstTry must be a boolean');
  return { goalFirstTry: input.goalFirstTry, securityFirstTry: input.securityFirstTry };
}

export function parseTownhallInput(input) {
  check(isPlainObject(input) && isInt(input.mistakes, 0, MAX_PAYSLIP_MISTAKES), 'mistakes', `mistakes must be an integer from 0 to ${MAX_PAYSLIP_MISTAKES}`);
  check(input.timedOut === undefined || typeof input.timedOut === 'boolean', 'timedOut', 'timedOut must be a boolean');
  return { mistakes: input.mistakes, timedOut: input.timedOut === true };
}

/* ---------- the rules per place ---------- */

/**
 * Chapter 1. Spent is derived from prices; the trip budget is fixed by the first trip. Before Chapter 2 a replay
 * re-runs the trip from that budget, so the wallet shows the latest trip. Once the week is planned (Chapter 2), the
 * wallet belongs to the envelopes and a grocery replay leaves it alone.
 */
function grocery(p, raw) {
  const run = parseGroceryInput(raw);
  const budget = p.tripBudget ?? p.wallet;
  const spent = tripCost(run);
  check(spent <= budget, 'caught', `this trip costs ₱${spent} but the budget is ₱${budget}`);
  const { allNeeds, stars } = rateRun(run);
  const xpGain = Math.max(0, xpForStars(stars) - xpForStars(p.stars.grocery || 0));
  const badge = allNeeds && run.wants.length === 0 ? GROCERY_BADGE : null;
  const progress = {
    ...p,
    wallet: weekPlanned(p) ? p.wallet : budget - spent, // (formerly quirk (a): replays overwrote the wallet)
    tripBudget: budget,
    xp: p.xp + xpGain,
    stars: withBestStars(p, 'grocery', stars),
    caught: run.caught,
    wants: run.wants,
    badges: badge ? addTo(p.badges, badge) : p.badges,
    completed: allNeeds ? addTo(p.completed, 'grocery') : p.completed,
    unlocked: allNeeds ? unlock(p, 'grocery') : p.unlocked,
  };
  return { progress, facts: { stars, xpGain, badge, allNeeds, spent } };
}

/** Chapter 2. The week is replayed from the start envelopes and the daily choices. */
function home(p, raw) {
  const { start, choices } = parseHomeInput(raw);
  const allowance = p.weekBudget ?? p.wallet;
  const total = ENVELOPE_IDS.reduce((n, id) => n + start[id], 0);
  check(total === allowance, 'start', `the envelopes hold ₱${total} but the allowance is ₱${allowance}`);
  const replay = replayWeek(start, choices);
  if (replay.error) throw new ValidationError(replay.error.message, { field: 'choices', day: replay.error.day });
  const rating = rateWeek({ start, end: replay.end, log: replay.log });
  const xpGain = Math.max(0, xpForWeek(rating.stars) - xpForWeek(p.stars.home || 0));
  const progress = {
    ...p,
    wallet: ENVELOPE_IDS.reduce((n, id) => n + replay.end[id], 0),
    weekBudget: allowance,
    envelopes: replay.end,
    xp: p.xp + xpGain,
    stars: withBestStars(p, 'home', rating.stars),
    badges: addTo(p.badges, HOME_BADGE), // quirk (b): given at any star level
    completed: addTo(p.completed, 'home'),
    unlocked: unlock(p, 'home'),
  };
  const { savingsUsed, dry, savedNothing } = rating;
  return { progress, facts: { stars: rating.stars, xpGain, badge: HOME_BADGE, savingsUsed, dry, savedNothing, end: replay.end } };
}

/** Chapter 3. Correctness is recomputed from which links are really safe. */
function cafe(p, raw) {
  const input = parseCafeInput(raw);
  const links = input.links.map(({ i, saysSafe }) => ({ i, correct: saysSafe === LINKS_SAFE[i] }));
  const { stars } = rateCafe({ flags: input.flags, links });
  const xpGain = Math.max(0, xpForCafe(stars) - xpForCafe(p.stars.cafe || 0));
  const progress = {
    ...p,
    xp: p.xp + xpGain,
    stars: withBestStars(p, 'cafe', stars),
    badges: addTo(p.badges, CAFE_BADGE),
    villain: VILLAIN,
    completed: addTo(p.completed, 'cafe'),
    unlocked: unlock(p, 'cafe'),
  };
  return { progress, facts: { stars, xpGain, badge: CAFE_BADGE, flags: input.flags, links } };
}

/** Chapter 4. Shop A (the scam) saves nothing; Shop B sets 3 stars and pays flat XP once. */
function mall(p, raw) {
  const { shop } = parseMallInput(raw);
  if (shop === 'A') return { progress: p, facts: { stars: 0, xpGain: 0, badge: null }, changed: false };
  const xpGain = p.completed.includes('mall') ? 0 : MALL_XP; // quirk (d): flat, first time only
  const progress = {
    ...p,
    xp: p.xp + xpGain,
    stars: { ...p.stars, mall: 3 },
    badges: addTo(p.badges, MALL_BADGE),
    completed: addTo(p.completed, 'mall'),
    unlocked: unlock(p, 'mall'),
  };
  return { progress, facts: { stars: 3, xpGain, badge: MALL_BADGE } };
}

/** Chapter 5 (client-reported). */
function bank(p, raw) {
  const run = parseBankInput(raw);
  const stars = rateBank(run);
  const xpGain = p.completed.includes('bank') ? 0 : BANK_XP;
  const progress = {
    ...p,
    xp: p.xp + xpGain,
    stars: withBestStars(p, 'bank', stars),
    badges: addTo(addTo(p.badges, BANK_BADGE), SECURITY_BADGE),
    completed: addTo(p.completed, 'bank'),
    unlocked: unlock(p, 'bank'),
  };
  return { progress, facts: { stars, xpGain, badge: BANK_BADGE } };
}

/** Chapter 6 (client-reported). The last stop: unlocks nothing. Running out of time is a fail: 0 stars, nothing saved. */
function townhall(p, raw) {
  const { mistakes, timedOut } = parseTownhallInput(raw);
  // Ran out of time: no stars, nothing saved (no XP, badges or completion); the player can only retry.
  if (timedOut) return { progress: p, facts: { stars: 0, xpGain: 0, badge: null, badge2: null, timedOut: true }, changed: false };
  const stars = ratePayslip(mistakes);
  const xpGain = p.completed.includes('townhall') ? 0 : PAYSLIP_XP;
  const [badge, badge2] = PAYSLIP_BADGES;
  const progress = {
    ...p,
    xp: p.xp + xpGain,
    stars: withBestStars(p, 'townhall', stars),
    badges: addTo(addTo(p.badges, badge), badge2),
    completed: addTo(p.completed, 'townhall'),
  };
  return { progress, facts: { stars, xpGain, badge, badge2 } };
}

const RULES = { grocery, home, cafe, mall, bank, townhall };

/**
 * Applies one result. Throws ValidationError (bad input), PlaceLockedError (place not unlocked) or
 * InvariantError (the result would break the aggregate).
 */
export function applyResult(p, place, input) {
  if (!isPlace(place)) throw new ValidationError(`unknown place: ${place}`, { field: 'place' });
  if (!p.unlocked.includes(place)) throw new PlaceLockedError(place);
  const { progress, facts, changed = true } = RULES[place](p, input);
  if (changed) checkInvariants(progress, p);
  return { progress, facts, changed };
}
