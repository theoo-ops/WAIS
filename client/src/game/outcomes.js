/*
 * The end-of-mini-game rules, lifted out of App.jsx unchanged so they can be characterization-tested.
 * Each finish* takes the game state as it is and returns { game, result }: the next state, and what the
 * Result screen shows. App.jsx calls these and keeps only the screen changes.
 */
import { EMPTY_CAUGHT, explainRun, rateRun, xpForStars } from '../data/chapter1.js';
import { EMPTY_ENVELOPES, explainWeek, rateWeek, xpForWeek } from '../data/chapter2.js';
import { explainCafe, rateCafe, xpForCafe } from '../data/chapter3.js';
import { EXPLAIN_SAFE, EXPLAIN_SCAMMED, MALL_BADGE, MALL_XP } from '../data/chapter4.js';
import { BANK_BADGE, BANK_XP, EXPLAIN_BANK, rateBank } from '../data/chapter5.js';
import { EXPLAIN_PAYSLIP, PAYSLIP_BADGES, PAYSLIP_XP, ratePayslip } from '../data/chapter6.js';

export const BLANK = {
  player: { name: '', avatar: null },
  xp: 0,
  wallet: 500, // ₱500 job advance from the prologue
  stars: {},
  caught: EMPTY_CAUGHT, // last shopping trip, shown in the Bag
  wants: [],
  badges: [],
  unlocked: ['grocery'],
  completed: [],
  tripBudget: null, // wallet before the first grocery trip; replays reuse it so the trip is only paid for once
  weekBudget: null, // wallet before the first week plan; same idea for Chapter 2
  envelopes: EMPTY_ENVELOPES,
  villain: null, // set to 'Mr. Phish' after Chapter 3
  brokeSeen: false, // the out-of-money map event (three 1-star results) has been shown and dismissed
  lastPlayed: null, // ms timestamp, stamped on every save and when the page closes
};

const add = (list, id) => (list.includes(id) ? list : [...list, id]);
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

/** The out-of-money map event shows once the player has three mini-game results of exactly 1 star, until dismissed. */
export const isBroke = (g) => !g.brokeSeen && Object.values(g.stars || {}).filter((s) => s === 1).length >= 3;

/** Older saves predate `completed` and unlocked Town Hall after Chapter 1; map them onto the new progression. */
export function migrate(saved) {
  const g = { ...BLANK, ...saved };
  if (!saved.completed) {
    const done = Boolean(saved.stars?.grocery);
    g.completed = done ? ['grocery'] : [];
    g.unlocked = done ? ['grocery', 'home'] : ['grocery'];
  }
  return g;
}

/** Chapter 1. `budget` is the wallet when the trip started (tripBudget ?? wallet). */
export function finishGrocery(g, run, budget) {
  const { allNeeds, stars } = rateRun(run);
  const wallet = budget - run.spent;
  const xpGain = Math.max(0, xpForStars(stars) - xpForStars(g.stars.grocery || 0));
  const badge = allNeeds && run.wants.length === 0 ? 'Smart Shopper' : null;
  const unlocked = allNeeds ? 'Home' : null;
  const game = {
    ...g,
    wallet,
    tripBudget: budget,
    xp: g.xp + xpGain,
    stars: { ...g.stars, grocery: Math.max(g.stars.grocery || 0, stars) },
    caught: run.caught,
    wants: run.wants,
    badges: badge && !g.badges.includes(badge) ? [...g.badges, badge] : g.badges,
    completed: allNeeds ? add(g.completed, 'grocery') : g.completed,
    unlocked: allNeeds ? add(g.unlocked, 'home') : g.unlocked,
  };
  const result = {
    retry: 'catch',
    retryOnly: stars === 0,
    unlockId: allNeeds ? 'home' : null,
    title: allNeeds ? 'Task Completed!' : "Time's Up!",
    stars, xpGain, wallet, badge, unlocked,
    explanation: explainRun({ ...run, allNeeds, wallet }),
  };
  return { game, result };
}

/** Chapter 2. `allowance` is the wallet when the week started (weekBudget ?? wallet). */
export function finishWeek(g, run, allowance) {
  const rating = rateWeek(run);
  const wallet = sum(run.end);
  const xpGain = Math.max(0, xpForWeek(rating.stars) - xpForWeek(g.stars.home || 0));
  const badge = 'Budget Master';
  const game = {
    ...g,
    wallet,
    weekBudget: allowance,
    envelopes: run.end,
    xp: g.xp + xpGain,
    stars: { ...g.stars, home: Math.max(g.stars.home || 0, rating.stars) },
    badges: add(g.badges, badge),
    completed: add(g.completed, 'home'),
    unlocked: add(g.unlocked, 'cafe'),
  };
  const result = {
    retry: 'budget',
    unlockId: 'cafe',
    title: 'Task Completed!',
    stars: rating.stars, xpGain, wallet, badge, unlocked: 'Internet Cafe',
    explanation: explainWeek(rating),
  };
  return { game, result };
}

/** Chapter 3. run = { flags, links: [{ i, correct }] }. */
export function finishCafe(g, run) {
  const { stars } = rateCafe(run);
  const xpGain = Math.max(0, xpForCafe(stars) - xpForCafe(g.stars.cafe || 0));
  const badge = 'Phish Spotter';
  const game = {
    ...g,
    xp: g.xp + xpGain,
    stars: { ...g.stars, cafe: Math.max(g.stars.cafe || 0, stars) },
    badges: add(g.badges, badge),
    villain: 'Mr. Phish',
    completed: add(g.completed, 'cafe'),
    unlocked: add(g.unlocked, 'mall'),
  };
  const result = {
    retry: 'email',
    unlockId: 'mall',
    title: 'Task Completed!',
    stars, xpGain, wallet: g.wallet, badge, unlocked: 'Mall',
    explanation: explainCafe(run),
  };
  return { game, result };
}

/** Chapter 4, Shop A: the seller vanished. No rewards and nothing saved; Retry goes back to the shops. */
export function finishScammed(g) {
  const result = {
    retry: 'shops',
    retryOnly: true,
    unlockId: null,
    title: 'Try Again!',
    stars: 0, xpGain: 0, wallet: g.wallet, badge: null, unlocked: null,
    explanation: EXPLAIN_SCAMMED,
  };
  return { game: g, result };
}

/** Chapter 4, Shop B: paid safely. Completes the Mall and unlocks the Bank. */
export function finishSafe(g) {
  const xpGain = g.completed.includes('mall') ? 0 : MALL_XP;
  const game = {
    ...g,
    xp: g.xp + xpGain,
    stars: { ...g.stars, mall: 3 },
    badges: add(g.badges, MALL_BADGE),
    completed: add(g.completed, 'mall'),
    unlocked: add(g.unlocked, 'bank'),
  };
  const result = {
    retry: 'shops',
    unlockId: 'bank',
    title: 'Task Completed!',
    stars: 3, xpGain, wallet: g.wallet, badge: MALL_BADGE, unlocked: 'Bank',
    explanation: EXPLAIN_SAFE,
  };
  return { game, result };
}

/** Chapter 5. run = { goalFirstTry, securityFirstTry }. */
export function finishBank(g, run) {
  const stars = rateBank(run);
  const xpGain = g.completed.includes('bank') ? 0 : BANK_XP;
  const game = {
    ...g,
    xp: g.xp + xpGain,
    stars: { ...g.stars, bank: Math.max(g.stars.bank || 0, stars) },
    badges: add(add(g.badges, BANK_BADGE), 'Secure Account'),
    completed: add(g.completed, 'bank'),
    unlocked: add(g.unlocked, 'townhall'),
  };
  const result = {
    retry: 'saving',
    unlockId: 'townhall',
    title: 'Task Completed!',
    stars, xpGain, wallet: g.wallet, badge: BANK_BADGE, unlocked: 'Town Hall',
    explanation: EXPLAIN_BANK,
  };
  return { game, result };
}

/** Chapter 6. Completes Town Hall (the last stop). */
export function finishPayslip(g, { mistakes }) {
  const stars = ratePayslip(mistakes);
  const xpGain = g.completed.includes('townhall') ? 0 : PAYSLIP_XP;
  const [badge, badge2] = PAYSLIP_BADGES;
  const game = {
    ...g,
    xp: g.xp + xpGain,
    stars: { ...g.stars, townhall: Math.max(g.stars.townhall || 0, stars) },
    badges: add(add(g.badges, badge), badge2),
    completed: add(g.completed, 'townhall'),
  };
  const result = {
    retry: 'payslip',
    unlockId: null,
    title: 'Task Completed!',
    stars, xpGain, wallet: g.wallet, badge, badge2, unlocked: null,
    explanation: EXPLAIN_PAYSLIP,
  };
  return { game, result };
}
