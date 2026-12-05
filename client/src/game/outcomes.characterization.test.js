/*
 * Characterization tests for every finish* outcome at every star level, plus isBroke and migrate.
 * They describe today's behaviour, quirks included (see README, "Decisions I made").
 *
 * Written against App.jsx's logic (commit 87ce13a); since the rules moved into @wais/core three things changed
 * in the INPUTS only, never in the expected stars, XP, badges, wallet or text:
 *   - a place must be unlocked to accept a result (new domain invariant), so states unlock it first;
 *   - the week is replayed from its daily choices, so week runs are real, playable weeks;
 *   - link answers carry `saysSafe`, so the core can recompute `correct`.
 */
import { describe, expect, it } from 'vitest';
import {
  BLANK, finishBank, finishCafe, finishGrocery, finishPayslip, finishSafe, finishScammed, finishWeek, isBroke, migrate,
} from './outcomes.js';

const ALL_NEEDS = { rice: 1, eggs: 2, soap: 3, busfare: 2 };
const NEEDS_COST = 50 + 2 * 12 + 3 * 20 + 2 * 15; // 164
const PRICE = { soda: 25, chips: 20, candy: 10, sneakers: 120 };
const run = (caught, wants = []) => {
  const spent = Object.entries(caught).reduce((n, [id, k]) => n + k * { rice: 50, eggs: 12, soap: 20, busfare: 15 }[id], 0)
    + wants.reduce((n, id) => n + PRICE[id], 0);
  return { caught, wants, spent };
};
const game = (over = {}) => ({ ...BLANK, player: { name: 'Ana', avatar: 'girl' }, ...over });
const ORDER = ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'];
/** A game where every place up to `place` is unlocked (but nothing completed). */
const at = (place, over = {}) => game({ unlocked: ORDER.slice(0, ORDER.indexOf(place) + 1), ...over });
const SAFE = [true, false, false, true, false, true];

describe('finishGrocery', () => {
  it('3 stars: all needs, no wants: Smart Shopper, completes grocery and unlocks home', () => {
    const { game: g, result } = finishGrocery(game(), run(ALL_NEEDS), 500);
    expect(g).toMatchObject({
      wallet: 500 - NEEDS_COST, tripBudget: 500, xp: 40, stars: { grocery: 3 }, caught: ALL_NEEDS, wants: [],
      badges: ['Smart Shopper'], completed: ['grocery'], unlocked: ['grocery', 'home'],
    });
    expect(result).toMatchObject({ retry: 'catch', retryOnly: false, unlockId: 'home', title: 'Task Completed!', stars: 3, xpGain: 40, wallet: 336, badge: 'Smart Shopper', unlocked: 'Home' });
    expect(result.explanation).toBe('You caught every Need and dodged every Want. That keeps ₱336 in your wallet until payday!');
  });

  it('2 stars: all needs and two wants: no badge, still completes', () => {
    const { game: g, result } = finishGrocery(game(), run(ALL_NEEDS, ['candy', 'chips']), 500);
    expect(g).toMatchObject({ wallet: 306, xp: 30, stars: { grocery: 2 }, badges: [], completed: ['grocery'], unlocked: ['grocery', 'home'] });
    expect(result).toMatchObject({ stars: 2, xpGain: 30, badge: null, unlocked: 'Home', title: 'Task Completed!' });
    expect(result.explanation).toBe('Candy is a sweet treat, so it is a want. The Wants you caught cost you ₱30.');
  });

  it('1 star with all needs and the sneakers', () => {
    const { game: g, result } = finishGrocery(game(), run(ALL_NEEDS, ['candy', 'soda', 'sneakers']), 500);
    expect(g).toMatchObject({ wallet: 500 - NEEDS_COST - 155, xp: 20, stars: { grocery: 1 }, completed: ['grocery'] });
    expect(result.explanation).toMatch(/^You caught the 70% OFF sneakers and lost ₱120\./);
  });

  it('1 star, need missed: does not complete or unlock; title is Time\'s Up', () => {
    const { game: g, result } = finishGrocery(game(), run({ rice: 1, eggs: 2, soap: 1, busfare: 0 }), 500);
    expect(g).toMatchObject({ wallet: 500 - 94, xp: 20, stars: { grocery: 1 }, completed: [], unlocked: ['grocery'], tripBudget: 500 });
    expect(result).toMatchObject({ title: "Time's Up!", retryOnly: false, unlockId: null, unlocked: null, stars: 1 });
    expect(result.explanation).toMatch(/^Time ran out/);
  });

  it('0 stars: retry only, stars recorded as 0, still pays for the trip', () => {
    const { game: g, result } = finishGrocery(game(), run({ rice: 1, eggs: 0, soap: 0, busfare: 0 }), 500);
    expect(g).toMatchObject({ wallet: 450, xp: 0, stars: { grocery: 0 }, completed: [] });
    expect(result).toMatchObject({ retryOnly: true, stars: 0, xpGain: 0 });
  });

  it('replays: XP only for improvement, stars keep the best, budget fixed at the first trip', () => {
    const first = finishGrocery(game(), run(ALL_NEEDS, ['candy', 'chips']), 500).game; // 2 stars, wallet 306
    const better = finishGrocery(first, run(ALL_NEEDS), first.tripBudget ?? first.wallet);
    expect(better.result.xpGain).toBe(10);
    expect(better.game).toMatchObject({ xp: 40, wallet: 336, tripBudget: 500, stars: { grocery: 3 }, badges: ['Smart Shopper'] });
    const worse = finishGrocery(better.game, run({ rice: 1, eggs: 0, soap: 0, busfare: 0 }), 500);
    expect(worse.result).toMatchObject({ xpGain: 0, stars: 0 });
    expect(worse.game).toMatchObject({ xp: 40, stars: { grocery: 3 }, wallet: 450, completed: ['grocery'] });
  });

  // Quirk (a) was fixed on purpose (2026-12-05): a grocery replay after Chapter 2 used to overwrite the wallet with
  // tripBudget - spent. Now the wallet belongs to the envelopes once the week is planned.
  it('replaying grocery after home keeps the wallet (formerly quirk (a))', () => {
    const g = game({ wallet: 120, tripBudget: 500, weekBudget: 336, stars: { grocery: 3, home: 3 }, completed: ['grocery', 'home'], unlocked: ['grocery', 'home', 'cafe'] });
    const { game: next, result } = finishGrocery(g, run(ALL_NEEDS, ['candy']));
    expect(next).toMatchObject({ wallet: 120, wants: ['candy'], stars: { grocery: 3 }, tripBudget: 500 });
    expect(result.wallet).toBe(120);
  });
});

describe('replays', () => {
  it('do not announce or celebrate an unlock that already happened', () => {
    const first = finishGrocery(game(), run(ALL_NEEDS));
    expect(first.result).toMatchObject({ unlockId: 'home', unlocked: 'Home' });
    const again = finishGrocery(first.game, run(ALL_NEEDS));
    expect(again.result).toMatchObject({ unlockId: null, unlocked: null, title: 'Task Completed!', stars: 3 });
  });
});

describe('finishWeek', () => {
  const start = { food: 150, transport: 100, savings: 100, fun: 150 };
  /** The Week screen's log: one entry per day, `from` = the paying envelope or null. */
  const log = (froms) => froms.map((from, k) => ({ day: k + 1, title: '', from, cost: 0 }));
  const UNLOCKED = ['grocery', 'home', 'cafe'];

  it('3 stars: Budget Master, wallet is the envelope total, unlocks cafe', () => {
    const end = { food: 80, transport: 70, savings: 100, fun: 40 };
    const { game: g, result } = finishWeek(at('home', { wallet: 500 }), { start, end, log: log(['transport', 'food', 'fun', 'food', 'fun', null, null]) });
    expect(g).toMatchObject({ wallet: 290, weekBudget: 500, envelopes: end, xp: 60, stars: { home: 3 }, badges: ['Budget Master'], completed: ['home'], unlocked: UNLOCKED });
    expect(result).toMatchObject({ retry: 'budget', unlockId: 'cafe', title: 'Task Completed!', stars: 3, xpGain: 60, wallet: 290, badge: 'Budget Master', unlocked: 'Internet Cafe' });
    expect(result.explanation).toMatch(/^Your Savings stayed safe/);
  });

  it('2 stars: savings used', () => {
    const end = { food: 80, transport: 70, savings: 40, fun: 100 };
    const { game: g, result } = finishWeek(at('home'), { start, end, log: log(['transport', 'food', 'fun', 'food', 'savings', null, null]) });
    expect(g).toMatchObject({ xp: 40, stars: { home: 2 }, envelopes: end });
    expect(result.explanation).toMatch(/^You dipped into Savings/);
  });

  it('quirk (b): 1 star still gives Budget Master, completion and the unlock', () => {
    const lean = { food: 435, transport: 30, savings: 0, fun: 35 };
    const end = { food: 345, transport: 0, savings: 0, fun: 0 };
    const { game: g, result } = finishWeek(at('home'), { start: lean, end, log: log(['transport', null, null, 'food', 'food', 'fun', null]) });
    expect(g).toMatchObject({ xp: 20, wallet: 345, envelopes: end, stars: { home: 1 }, badges: ['Budget Master'], completed: ['home'], unlocked: UNLOCKED });
    expect(result.explanation).toBe('Your Transport and Fun envelopes ran dry. Next week, put a little more there. You did not put anything in Savings. Even ₱20 a week adds up!');
  });

  it('replays: XP only for improvement, weekBudget stays the allowance', () => {
    const rough = { food: 70, transport: 30, savings: 250, fun: 150 };
    const first = finishWeek(at('home'), { start: rough, log: log(['transport', 'food', 'fun', 'food', 'savings', null, null]) });
    expect(first.result.stars).toBe(1);
    const again = finishWeek(first.game, { start, log: log(['transport', 'food', 'fun', 'food', 'fun', null, null]) });
    expect(again.result.xpGain).toBe(40);
    expect(again.game).toMatchObject({ xp: 60, weekBudget: 500, stars: { home: 3 }, badges: ['Budget Master'] });
  });
});

describe('finishCafe', () => {
  const FLAGS = ['sender', 'deadline', 'grammar', 'link'];
  const links = (wrong = []) => [0, 1, 2, 3, 4, 5].map((i) => ({ i, correct: !wrong.includes(i), saysSafe: wrong.includes(i) ? !SAFE[i] : SAFE[i] }));

  it('3 stars: Phish Spotter, villain revealed, unlocks the mall; wallet untouched', () => {
    const { game: g, result } = finishCafe(at('cafe', { wallet: 290 }), { flags: FLAGS, links: links() });
    expect(g).toMatchObject({ wallet: 290, xp: 60, stars: { cafe: 3 }, badges: ['Phish Spotter'], villain: 'Mr. Phish', completed: ['cafe'], unlocked: ['grocery', 'home', 'cafe', 'mall'] });
    expect(result).toMatchObject({ retry: 'email', unlockId: 'mall', stars: 3, xpGain: 60, wallet: 290, badge: 'Phish Spotter', unlocked: 'Mall' });
    expect(result.explanation).toBe('You spotted every red flag. Remember: pause, read slowly, and verify through the official channel.');
  });

  it('2 stars: explanation names the missed flag', () => {
    const { result } = finishCafe(at('cafe'), { flags: ['sender', 'deadline', 'link'], links: links() });
    expect(result.stars).toBe(2);
    expect(result.explanation).toMatch(/^You missed the bad grammar in the email\./);
  });

  it('1 star: explanation is the lesson of the last wrong link', () => {
    const { game: g, result } = finishCafe(at('cafe'), { flags: [], links: links([1, 2]) });
    expect(g).toMatchObject({ xp: 20, stars: { cafe: 1 }, completed: ['cafe'] });
    expect(result.explanation).toMatch(/^The link said 'paypa1\.com'/);
  });
});

describe('finishScammed / finishSafe (Chapter 4)', () => {
  it('Shop A changes nothing and offers retry only', () => {
    const g = at('mall', { wallet: 290, xp: 100 });
    const out = finishScammed(g);
    expect(out.game).toBe(g);
    expect(out.result).toMatchObject({ retry: 'shops', retryOnly: true, title: 'Try Again!', stars: 0, xpGain: 0, wallet: 290, badge: null, unlocked: null });
  });

  it('Shop B: 3 stars, 60 XP the first time only, Scam Buster, unlocks the bank', () => {
    const first = finishSafe(at('mall'));
    expect(first.game).toMatchObject({ xp: 60, stars: { mall: 3 }, badges: ['Scam Buster'], completed: ['mall'], unlocked: ['grocery', 'home', 'cafe', 'mall', 'bank'] });
    expect(first.result).toMatchObject({ unlockId: 'bank', stars: 3, xpGain: 60, badge: 'Scam Buster', unlocked: 'Bank' });
    const again = finishSafe(first.game);
    expect(again.result.xpGain).toBe(0);
    expect(again.game.xp).toBe(60);
  });
});

describe('finishBank (Chapter 5)', () => {
  it.each([
    [false, false, 1], [true, false, 2], [false, true, 2], [true, true, 3],
  ])('goal %s, security %s: %i stars', (goalFirstTry, securityFirstTry, stars) => {
    const { game: g, result } = finishBank(at('bank'), { goalFirstTry, securityFirstTry });
    expect(g).toMatchObject({ xp: 60, stars: { bank: stars }, badges: ['Smart Saver', 'Secure Account'], completed: ['bank'], unlocked: [...ORDER] });
    expect(result).toMatchObject({ retry: 'saving', unlockId: 'townhall', stars, xpGain: 60, badge: 'Smart Saver', unlocked: 'Town Hall' });
  });

  it('flat XP once; stars keep the best', () => {
    const first = finishBank(at('bank'), { goalFirstTry: true, securityFirstTry: true }).game;
    const again = finishBank(first, { goalFirstTry: false, securityFirstTry: false });
    expect(again.result).toMatchObject({ xpGain: 0, stars: 1 });
    expect(again.game).toMatchObject({ xp: 60, stars: { bank: 3 } });
  });
});

describe('finishPayslip (Chapter 6)', () => {
  it.each([[0, 3], [1, 2], [2, 2], [3, 1], [12, 1]])('%i mistakes: %i stars', (mistakes, stars) => {
    const { game: g, result } = finishPayslip(at('townhall'), { mistakes });
    expect(g).toMatchObject({ xp: 60, stars: { townhall: stars }, badges: ['Tax Aware', 'Bookkeeper'], completed: ['townhall'], unlocked: [...ORDER] });
    expect(result).toMatchObject({ retry: 'payslip', unlockId: null, stars, xpGain: 60, badge: 'Tax Aware', badge2: 'Bookkeeper', unlocked: null });
  });

  it('running out of time: 0 stars, Retry only, nothing saved', () => {
    const g = at('townhall');
    const { game: next, result } = finishPayslip(g, { mistakes: 2, timedOut: true });
    expect(next).toBe(g);
    expect(result).toMatchObject({ title: "Time's Up!", retryOnly: true, retry: 'payslip', stars: 0, xpGain: 0, badge: null, unlocked: null });
  });

  it('flat XP once', () => {
    const first = finishPayslip(at('townhall'), { mistakes: 4 }).game;
    const again = finishPayslip(first, { mistakes: 0 });
    expect(again.result.xpGain).toBe(0);
    expect(again.game).toMatchObject({ xp: 60, stars: { townhall: 3 } });
  });
});

describe('isBroke', () => {
  it('needs three results of exactly 1 star and the event not yet seen', () => {
    expect(isBroke({ stars: { grocery: 1, home: 1, cafe: 1 }, brokeSeen: false })).toBe(true);
    expect(isBroke({ stars: { grocery: 1, home: 1, cafe: 1, bank: 1 }, brokeSeen: false })).toBe(true);
    expect(isBroke({ stars: { grocery: 1, home: 1, cafe: 1 }, brokeSeen: true })).toBe(false);
    expect(isBroke({ stars: { grocery: 1, home: 1, cafe: 2, mall: 0 }, brokeSeen: false })).toBe(false);
    expect(isBroke({ brokeSeen: false })).toBe(false);
  });
});

describe('migrate', () => {
  it('fills defaults from BLANK', () => {
    expect(migrate({ player: { name: 'Ana', avatar: 'girl' }, completed: [] })).toEqual({ ...BLANK, player: { name: 'Ana', avatar: 'girl' }, completed: [] });
  });
  it('old saves without `completed`: grocery done if it has stars', () => {
    const g = migrate({ player: { name: 'Ana', avatar: 'girl' }, stars: { grocery: 2 }, unlocked: ['grocery', 'townhall'] });
    expect(g.completed).toEqual(['grocery']);
    expect(g.unlocked).toEqual(['grocery', 'home']);
  });
  it('old saves without `completed` and no grocery stars start over at the grocery', () => {
    const g = migrate({ player: { name: 'Ana', avatar: 'girl' }, stars: { grocery: 0 }, unlocked: ['grocery', 'townhall'] });
    expect(g.completed).toEqual([]);
    expect(g.unlocked).toEqual(['grocery']);
  });
  it('keeps newer saves as they are', () => {
    const saved = { ...BLANK, player: { name: 'Ana', avatar: 'girl' }, completed: ['grocery'], unlocked: ['grocery', 'home'], xp: 40 };
    expect(migrate(saved)).toEqual(saved);
  });
});
