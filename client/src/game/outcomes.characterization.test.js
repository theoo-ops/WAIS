/*
 * Characterization tests for every finish* outcome at every star level, plus isBroke and migrate.
 * They describe today's behaviour, quirks included (see README, "Decisions I made").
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

  it('quirk (a): replaying grocery after home overwrites the wallet with tripBudget - spent', () => {
    const g = game({ wallet: 120, tripBudget: 500, stars: { grocery: 3, home: 3 }, completed: ['grocery', 'home'], unlocked: ['grocery', 'home', 'cafe'] });
    expect(finishGrocery(g, run(ALL_NEEDS), g.tripBudget ?? g.wallet).game.wallet).toBe(336);
  });
});

describe('finishWeek', () => {
  const start = { food: 150, transport: 100, savings: 100, fun: 150 };
  const log = (froms) => froms.map((from, k) => ({ day: k + 1, title: '', from, cost: 0 }));

  it('3 stars: Budget Master, wallet is the envelope total, unlocks cafe', () => {
    const end = { food: 80, transport: 70, savings: 100, fun: 40 };
    const { game: g, result } = finishWeek(game({ wallet: 336 }), { start, end, log: log(['transport', 'food', 'fun', 'food', 'fun', null, null]) }, 500);
    expect(g).toMatchObject({ wallet: 290, weekBudget: 500, envelopes: end, xp: 60, stars: { home: 3 }, badges: ['Budget Master'], completed: ['home'], unlocked: ['grocery', 'cafe'] });
    expect(result).toMatchObject({ retry: 'budget', unlockId: 'cafe', title: 'Task Completed!', stars: 3, xpGain: 60, wallet: 290, badge: 'Budget Master', unlocked: 'Internet Cafe' });
    expect(result.explanation).toMatch(/^Your Savings stayed safe/);
  });

  it('2 stars: savings used', () => {
    const { game: g, result } = finishWeek(game(), { start, end: { food: 80, transport: 70, savings: 40, fun: 100 }, log: log(['savings']) }, 500);
    expect(g).toMatchObject({ xp: 40, stars: { home: 2 } });
    expect(result.explanation).toMatch(/^You dipped into Savings/);
  });

  it('quirk (b): 1 star still gives Budget Master, completion and the unlock', () => {
    const { game: g, result } = finishWeek(game(), { start: { ...start, savings: 0 }, end: { food: 10, transport: 0, savings: 0, fun: 0 }, log: log([]) }, 500);
    expect(g).toMatchObject({ xp: 20, stars: { home: 1 }, badges: ['Budget Master'], completed: ['home'], unlocked: ['grocery', 'cafe'] });
    expect(result.explanation).toBe('Your Transport and Fun envelopes ran dry. Next week, put a little more there. You did not put anything in Savings. Even ₱20 a week adds up!');
  });

  it('replays: XP only for improvement, weekBudget stays the allowance', () => {
    const first = finishWeek(game(), { start, end: { food: 10, transport: 0, savings: 0, fun: 0 }, log: log(['savings']) }, 500).game;
    const again = finishWeek(first, { start, end: { food: 80, transport: 70, savings: 100, fun: 40 }, log: log([]) }, first.weekBudget);
    expect(again.result.xpGain).toBe(40);
    expect(again.game).toMatchObject({ xp: 60, weekBudget: 500, stars: { home: 3 }, badges: ['Budget Master'] });
  });
});

describe('finishCafe', () => {
  const FLAGS = ['sender', 'deadline', 'grammar', 'link'];
  const links = (wrong = []) => [0, 1, 2, 3, 4, 5].map((i) => ({ i, correct: !wrong.includes(i) }));

  it('3 stars: Phish Spotter, villain revealed, unlocks the mall; wallet untouched', () => {
    const { game: g, result } = finishCafe(game({ wallet: 290 }), { flags: FLAGS, links: links() });
    expect(g).toMatchObject({ wallet: 290, xp: 60, stars: { cafe: 3 }, badges: ['Phish Spotter'], villain: 'Mr. Phish', completed: ['cafe'], unlocked: ['grocery', 'mall'] });
    expect(result).toMatchObject({ retry: 'email', unlockId: 'mall', stars: 3, xpGain: 60, wallet: 290, badge: 'Phish Spotter', unlocked: 'Mall' });
    expect(result.explanation).toBe('You spotted every red flag. Remember: pause, read slowly, and verify through the official channel.');
  });

  it('2 stars: explanation names the missed flag', () => {
    const { result } = finishCafe(game(), { flags: ['sender', 'deadline', 'link'], links: links() });
    expect(result.stars).toBe(2);
    expect(result.explanation).toMatch(/^You missed the bad grammar in the email\./);
  });

  it('1 star: explanation is the lesson of the last wrong link', () => {
    const { game: g, result } = finishCafe(game(), { flags: [], links: links([1, 2]) });
    expect(g).toMatchObject({ xp: 20, stars: { cafe: 1 }, completed: ['cafe'] });
    expect(result.explanation).toMatch(/^The link said 'paypa1\.com'/);
  });
});

describe('finishScammed / finishSafe (Chapter 4)', () => {
  it('Shop A changes nothing and offers retry only', () => {
    const g = game({ wallet: 290, xp: 100 });
    const out = finishScammed(g);
    expect(out.game).toBe(g);
    expect(out.result).toMatchObject({ retry: 'shops', retryOnly: true, title: 'Try Again!', stars: 0, xpGain: 0, wallet: 290, badge: null, unlocked: null });
  });

  it('Shop B: 3 stars, 60 XP the first time only, Scam Buster, unlocks the bank', () => {
    const first = finishSafe(game({ unlocked: ['grocery', 'home', 'cafe', 'mall'] }));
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
    const { game: g, result } = finishBank(game(), { goalFirstTry, securityFirstTry });
    expect(g).toMatchObject({ xp: 60, stars: { bank: stars }, badges: ['Smart Saver', 'Secure Account'], completed: ['bank'], unlocked: ['grocery', 'townhall'] });
    expect(result).toMatchObject({ retry: 'saving', unlockId: 'townhall', stars, xpGain: 60, badge: 'Smart Saver', unlocked: 'Town Hall' });
  });

  it('flat XP once; stars keep the best', () => {
    const first = finishBank(game(), { goalFirstTry: true, securityFirstTry: true }).game;
    const again = finishBank(first, { goalFirstTry: false, securityFirstTry: false });
    expect(again.result).toMatchObject({ xpGain: 0, stars: 1 });
    expect(again.game).toMatchObject({ xp: 60, stars: { bank: 3 } });
  });
});

describe('finishPayslip (Chapter 6)', () => {
  it.each([[0, 3], [1, 2], [2, 2], [3, 1], [12, 1]])('%i mistakes: %i stars', (mistakes, stars) => {
    const { game: g, result } = finishPayslip(game(), { mistakes });
    expect(g).toMatchObject({ xp: 60, stars: { townhall: stars }, badges: ['Tax Aware', 'Bookkeeper'], completed: ['townhall'], unlocked: ['grocery'] });
    expect(result).toMatchObject({ retry: 'payslip', unlockId: null, stars, xpGain: 60, badge: 'Tax Aware', badge2: 'Bookkeeper', unlocked: null });
  });

  it('flat XP once', () => {
    const first = finishPayslip(game(), { mistakes: 4 }).game;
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
