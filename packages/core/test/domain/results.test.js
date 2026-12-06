import { describe, expect, it } from 'vitest';
import {
  InvariantError, MAX_DROPS, MAX_PAYSLIP_MISTAKES, PLACE_ORDER, PlaceLockedError, ValidationError, WEEK,
  applyResult, blankProgress, checkInvariants, replayWeek, weekOptions,
} from '../../index.js';

const ALL_NEEDS = { rice: 1, eggs: 2, soap: 3, busfare: 2 };
const NONE = { rice: 0, eggs: 0, soap: 0, busfare: 0 };
const at = (place, over = {}) => ({ ...blankProgress('p1'), unlocked: PLACE_ORDER.slice(0, PLACE_ORDER.indexOf(place) + 1), ...over });
const err = (fn) => { try { fn(); } catch (e) { return e; } throw new Error('expected a throw'); };

describe('applyResult: shared rules', () => {
  it('rejects a place that is not unlocked', () => {
    expect(err(() => applyResult(blankProgress('p1'), 'home', {}))).toBeInstanceOf(PlaceLockedError);
  });
  it('rejects an unknown place', () => {
    expect(err(() => applyResult(blankProgress('p1'), 'casino', {}))).toBeInstanceOf(ValidationError);
  });
  it('never mutates the progress it was given', () => {
    const p = Object.freeze(at('grocery'));
    applyResult(p, 'grocery', { caught: ALL_NEEDS, wants: [] });
    expect(p.xp).toBe(0);
  });
});

describe('grocery', () => {
  it('derives spent from prices; the client cannot send it', () => {
    const { progress, facts } = applyResult(at('grocery'), 'grocery', { caught: ALL_NEEDS, wants: ['candy'], spent: 0, stars: 3, xp: 9999 });
    expect(facts).toEqual({ stars: 2, xpGain: 30, badge: null, allNeeds: true, spent: 174 });
    expect(progress.wallet).toBe(326);
    expect(progress.xp).toBe(30);
  });
  it('rejects a trip that costs more than the trip budget', () => {
    const e = err(() => applyResult(at('grocery', { wallet: 100 }), 'grocery', { caught: ALL_NEEDS, wants: [] }));
    expect(e).toBeInstanceOf(ValidationError);
    expect(e.message).toMatch(/costs ₱164 but the budget is ₱100/);
  });
  it('uses the fixed trip budget on replays, not the current wallet', () => {
    const p = at('grocery', { wallet: 10, tripBudget: 500 });
    expect(applyResult(p, 'grocery', { caught: ALL_NEEDS, wants: [] }).progress.wallet).toBe(336);
  });
  it('after the week is planned, a replay records the trip but leaves the wallet to the envelopes', () => {
    const p = at('cafe', { wallet: 126, tripBudget: 500, weekBudget: 336, completed: ['grocery', 'home'], stars: { grocery: 2, home: 3 } });
    const { progress, facts } = applyResult(p, 'grocery', { caught: ALL_NEEDS, wants: [] });
    expect(progress).toMatchObject({ wallet: 126, stars: { grocery: 3 }, xp: 10, wants: [] });
    expect(facts.spent).toBe(164);
  });
  it(`caps catches at the ${MAX_DROPS} drops a 45 s round can produce`, () => {
    expect(MAX_DROPS).toBe(53);
    const many = Array(MAX_DROPS - 7).fill('candy');
    expect(applyResult(at('grocery', { tripBudget: 100000 }), 'grocery', { caught: { ...ALL_NEEDS, busfare: 1 }, wants: many }).facts.stars).toBe(1);
    expect(err(() => applyResult(at('grocery', { tripBudget: 100000 }), 'grocery', { caught: ALL_NEEDS, wants: [...many, 'candy'] }))).toBeInstanceOf(ValidationError);
  });
  it.each([
    ['more than needed', { caught: { ...ALL_NEEDS, rice: 2 }, wants: [] }],
    ['a missing need', { caught: { rice: 1, eggs: 2, soap: 3 }, wants: [] }],
    ['an extra key', { caught: { ...ALL_NEEDS, gold: 1 }, wants: [] }],
    ['a negative count', { caught: { ...NONE, rice: -1 }, wants: [] }],
    ['a fraction', { caught: { ...NONE, eggs: 1.5 }, wants: [] }],
    ['an unknown want', { caught: NONE, wants: ['yacht'] }],
    ['wants not a list', { caught: NONE, wants: 'candy' }],
    ['no body', null],
  ])('rejects %s', (_, input) => {
    expect(err(() => applyResult(at('grocery'), 'grocery', input))).toBeInstanceOf(ValidationError);
  });
});

describe('home: the week is replayed', () => {
  const start = { food: 150, transport: 100, savings: 100, fun: 150 };
  const good = ['transport', 'food', 'fun', 'food', 'fun', null, null];

  it('derives end, wallet and stars from the choices', () => {
    const { progress, facts } = applyResult(at('home', { wallet: 500 }), 'home', { start, choices: good });
    expect(facts).toEqual({ stars: 3, xpGain: 60, badge: 'Budget Master', savingsUsed: false, dry: [], savedNothing: false, end: { food: 80, transport: 70, savings: 100, fun: 40 } });
    expect(progress).toMatchObject({ wallet: 290, weekBudget: 500, envelopes: facts.end });
  });
  it('requires the envelopes to hold exactly the allowance (weekBudget ?? wallet)', () => {
    expect(err(() => applyResult(at('home', { wallet: 499 }), 'home', { start, choices: good }))).toBeInstanceOf(ValidationError);
    expect(applyResult(at('home', { wallet: 3, weekBudget: 500 }), 'home', { start, choices: good }).progress.wallet).toBe(290);
  });
  it('rejects a choice that was not affordable that day', () => {
    const poor = { food: 0, transport: 0, savings: 500, fun: 0 };
    const e = err(() => applyResult(at('home'), 'home', { start: poor, choices: ['transport', null, null, null, 'savings', null, null] }));
    expect(e).toBeInstanceOf(ValidationError);
    expect(e.details).toMatchObject({ field: 'choices', day: 1 });
  });
  it('rejects a free choice on a day without one, unless nothing was affordable ("Skip it")', () => {
    expect(err(() => applyResult(at('home'), 'home', { start, choices: ['transport', 'food', 'fun', null, 'fun', null, null] }))).toBeInstanceOf(ValidationError);
    const poor = { food: 0, transport: 0, savings: 500, fun: 0 };
    const { facts } = applyResult(at('home'), 'home', { start: poor, choices: [null, null, null, null, 'savings', null, null] });
    expect(facts).toMatchObject({ stars: 1, savingsUsed: true, dry: ['Food', 'Transport', 'Fun'] });
  });
  it('rejects paying on the Day 7 check, a wrong number of days, or unknown envelopes', () => {
    expect(err(() => applyResult(at('home'), 'home', { start, choices: [...good.slice(0, 6), 'food'] }))).toBeInstanceOf(ValidationError);
    expect(err(() => applyResult(at('home'), 'home', { start, choices: good.slice(0, 6) }))).toBeInstanceOf(ValidationError);
    expect(err(() => applyResult(at('home'), 'home', { start, choices: ['bitcoin', ...good.slice(1)] }))).toBeInstanceOf(ValidationError);
  });
  it('weekOptions adds "Skip it" only when nothing on the list is affordable', () => {
    expect(weekOptions(WEEK[3], { food: 0, transport: 0, savings: 0, fun: 0 })).toEqual([
      { from: 'food', ok: false }, { from: 'fun', ok: false }, { from: null, skip: true, ok: true },
    ]);
    expect(weekOptions(WEEK[3], { food: 30, transport: 0, savings: 0, fun: 0 }).some((o) => o.skip)).toBe(false);
  });
  it('replayWeek logs like the Week screen: from is null on free days and on Day 7', () => {
    expect(replayWeek(start, good).log).toEqual([
      { day: 1, from: 'transport', cost: 30 }, { day: 2, from: 'food', cost: 40 }, { day: 3, from: 'fun', cost: 50 },
      { day: 4, from: 'food', cost: 30 }, { day: 5, from: 'fun', cost: 60 }, { day: 6, from: null, cost: 0 }, { day: 7, from: null, cost: 0 },
    ]);
  });
});

describe('cafe: correctness is recomputed', () => {
  const SAFE = [true, false, false, true, false, true];
  const answers = (flip = []) => SAFE.map((s, i) => ({ i, saysSafe: flip.includes(i) ? !s : s }));
  it('ignores any `correct` the client sends', () => {
    const lying = SAFE.map((s, i) => ({ i, saysSafe: !s, correct: true }));
    const { facts } = applyResult(at('cafe'), 'cafe', { flags: ['sender', 'deadline', 'grammar', 'link'], links: lying });
    expect(facts.stars).toBe(1);
    expect(facts.links.every((l) => !l.correct)).toBe(true);
  });
  it('3 stars and Mr. Phish with every flag and every link right', () => {
    const { progress, facts } = applyResult(at('cafe'), 'cafe', { flags: ['sender', 'deadline', 'grammar', 'link'], links: answers() });
    expect(facts).toMatchObject({ stars: 3, xpGain: 60, badge: 'Phish Spotter' });
    expect(progress).toMatchObject({ villain: 'Mr. Phish', unlocked: ['grocery', 'home', 'cafe', 'mall'] });
  });
  it.each([
    ['duplicate flags', { flags: ['sender', 'sender'], links: answers() }],
    ['unknown flags', { flags: ['typo'], links: answers() }],
    ['five links', { flags: [], links: answers().slice(0, 5) }],
    ['links out of order', { flags: [], links: [...answers()].reverse() }],
    ['a non-boolean answer', { flags: [], links: answers().map((l) => ({ ...l, saysSafe: 'yes' })) }],
  ])('rejects %s', (_, input) => {
    expect(err(() => applyResult(at('cafe'), 'cafe', input))).toBeInstanceOf(ValidationError);
  });
});

describe('mall', () => {
  it('Shop A saves nothing', () => {
    const p = at('mall', { xp: 100 });
    const out = applyResult(p, 'mall', { shop: 'A' });
    expect(out).toEqual({ progress: p, facts: { stars: 0, xpGain: 0, badge: null }, changed: false });
  });
  it('Shop B: 3 stars, flat 60 XP once, unlocks the bank', () => {
    const first = applyResult(at('mall'), 'mall', { shop: 'B' });
    expect(first.facts).toEqual({ stars: 3, xpGain: 60, badge: 'Scam Buster' });
    expect(applyResult(first.progress, 'mall', { shop: 'B' }).facts.xpGain).toBe(0);
  });
  it('rejects other shops', () => {
    expect(err(() => applyResult(at('mall'), 'mall', { shop: 'C' }))).toBeInstanceOf(ValidationError);
  });
});

describe('bank and townhall (client-reported)', () => {
  it('bank needs two booleans', () => {
    expect(applyResult(at('bank'), 'bank', { goalFirstTry: true, securityFirstTry: false }).facts).toEqual({ stars: 2, xpGain: 60, badge: 'Smart Saver' });
    expect(err(() => applyResult(at('bank'), 'bank', { goalFirstTry: 1, securityFirstTry: false }))).toBeInstanceOf(ValidationError);
  });
  it(`townhall accepts 0 to ${MAX_PAYSLIP_MISTAKES} mistakes`, () => {
    expect(applyResult(at('townhall'), 'townhall', { mistakes: MAX_PAYSLIP_MISTAKES }).facts.stars).toBe(1);
    for (const mistakes of [-1, MAX_PAYSLIP_MISTAKES + 1, 1.5, '0', null]) {
      expect(err(() => applyResult(at('townhall'), 'townhall', { mistakes }))).toBeInstanceOf(ValidationError);
    }
  });
  it('townhall: running out of time is a fail (0 stars) and saves nothing', () => {
    const p = at('townhall', { xp: 100 });
    expect(applyResult(p, 'townhall', { mistakes: 3, timedOut: true })).toEqual({
      progress: p, facts: { stars: 0, xpGain: 0, badge: null, badge2: null, timedOut: true }, changed: false,
    });
    const done = { ...p, completed: ['townhall'], stars: { townhall: 3 } };
    expect(applyResult(done, 'townhall', { mistakes: 0, timedOut: true }).progress.stars.townhall).toBe(3); // best kept
    expect(() => applyResult(p, 'townhall', { mistakes: 0, timedOut: 'yes' })).toThrow(ValidationError);
  });
  it('townhall unlocks nothing', () => {
    expect(applyResult(at('townhall'), 'townhall', { mistakes: 0 }).progress.unlocked).toEqual(PLACE_ORDER);
  });
});

describe('checkInvariants', () => {
  const p = blankProgress('p1');
  it.each([
    ['a negative wallet', { wallet: -1 }],
    ['fractional pesos', { wallet: 1.5 }],
    ['4 stars', { stars: { grocery: 4 } }],
    ['stars for an unknown place', { stars: { casino: 1 } }],
    ['a duplicate in unlocked', { unlocked: ['grocery', 'grocery'] }],
    ['a completed place that is locked', { completed: ['home'] }],
    ['an unknown badge', { badges: ['Gold Star'] }],
  ])('rejects %s', (_, over) => {
    expect(err(() => checkInvariants({ ...p, ...over }))).toBeInstanceOf(InvariantError);
  });
  it('rejects falling stars, lost unlocks and lost badges against the previous state', () => {
    const before = { ...p, stars: { grocery: 3 }, badges: ['Smart Shopper'] };
    expect(err(() => checkInvariants({ ...before, stars: { grocery: 2 } }, before))).toBeInstanceOf(InvariantError);
    expect(err(() => checkInvariants({ ...before, badges: [] }, before))).toBeInstanceOf(InvariantError);
    expect(err(() => checkInvariants({ ...before, unlocked: [] }, before))).toBeInstanceOf(InvariantError);
  });
});
