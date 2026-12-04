/*
 * Characterization tests: they pin down what the scoring rules do TODAY, quirks included,
 * so moving them into packages/core cannot change a single star or XP point. Written against client/src/data
 * before the move (commit 87ce13a) and kept unchanged apart from the import.
 */
import { describe, expect, it } from 'vitest';
import {
  ALL_BADGES, LINKS_SAFE, NEEDS, NEED_TOTAL, WEEK, finalStats, rateBank, rateCafe, ratePayslip, rateRun, rateWeek, xpForCafe, xpForStars, xpForWeek,
} from '../../index.js';

const LINKS = LINKS_SAFE.map((safe) => ({ safe }));

const ALL_NEEDS = { rice: 1, eggs: 2, soap: 3, busfare: 2 };

describe('rateRun (Chapter 1)', () => {
  it('needs 8 items in total', () => {
    expect(NEED_TOTAL).toBe(8);
    expect(NEEDS.map((n) => [n.id, n.need, n.price])).toEqual([['rice', 1, 50], ['eggs', 2, 12], ['soap', 3, 20], ['busfare', 2, 15]]);
  });
  it('3 stars: all needs and no wants', () => {
    expect(rateRun({ caught: ALL_NEEDS, wants: [] })).toEqual({ got: 8, allNeeds: true, stars: 3 });
  });
  it('2 stars: all needs and one or two wants', () => {
    expect(rateRun({ caught: ALL_NEEDS, wants: ['candy'] }).stars).toBe(2);
    expect(rateRun({ caught: ALL_NEEDS, wants: ['candy', 'sneakers'] }).stars).toBe(2);
  });
  it('1 star: all needs and three or more wants', () => {
    expect(rateRun({ caught: ALL_NEEDS, wants: ['candy', 'candy', 'chips'] })).toEqual({ got: 8, allNeeds: true, stars: 1 });
  });
  it('1 star: a need missed but at least half the list', () => {
    expect(rateRun({ caught: { rice: 1, eggs: 2, soap: 1, busfare: 0 }, wants: [] })).toEqual({ got: 4, allNeeds: false, stars: 1 });
  });
  it('0 stars: under half the list, whatever the wants', () => {
    expect(rateRun({ caught: { rice: 1, eggs: 2, soap: 0, busfare: 0 }, wants: [] })).toEqual({ got: 3, allNeeds: false, stars: 0 });
    expect(rateRun({ caught: { rice: 0, eggs: 0, soap: 0, busfare: 0 }, wants: ['soda'] }).stars).toBe(0);
  });
  it('counts at most `need` of each item and treats missing ids as 0', () => {
    expect(rateRun({ caught: { rice: 5, eggs: 2, soap: 3 }, wants: [] })).toEqual({ got: 6, allNeeds: false, stars: 1 });
  });
});

describe('rateWeek (Chapter 2)', () => {
  const start = { food: 150, transport: 100, savings: 100, fun: 150 };
  it('3 stars: savings untouched, something saved, no spending envelope empty', () => {
    expect(rateWeek({ start, end: { food: 80, transport: 70, savings: 100, fun: 40 }, log: [{ from: 'transport' }, { from: null }] }))
      .toEqual({ stars: 3, savingsUsed: false, dry: [], savedNothing: false });
  });
  it('2 stars: exactly one problem', () => {
    expect(rateWeek({ start, end: { food: 80, transport: 70, savings: 40, fun: 40 }, log: [{ from: 'savings' }] }).stars).toBe(2);
    expect(rateWeek({ start, end: { food: 0, transport: 70, savings: 100, fun: 40 }, log: [] })).toEqual({ stars: 2, savingsUsed: false, dry: ['Food'], savedNothing: false });
    expect(rateWeek({ start: { ...start, savings: 0 }, end: { food: 1, transport: 1, savings: 0, fun: 1 }, log: [] }).stars).toBe(2);
  });
  it('1 star: two or more problems; dry lists labels in envelope order and ignores Savings', () => {
    expect(rateWeek({ start: { ...start, savings: 0 }, end: { food: 10, transport: 0, savings: 0, fun: 0 }, log: [] }))
      .toEqual({ stars: 1, savingsUsed: false, dry: ['Transport', 'Fun'], savedNothing: true });
  });
  it('has seven days, the last one free', () => {
    expect(WEEK.map((d) => d.cost)).toEqual([30, 40, 50, 30, 60, 35, 0]);
    expect(WEEK[6].last).toBe(true);
  });
});

describe('rateCafe (Chapter 3)', () => {
  const links = (right) => LINKS.map((_, i) => ({ i, correct: i < right }));
  it('3 stars: all four flags and 5+ links right', () => {
    expect(rateCafe({ flags: ['sender', 'deadline', 'grammar', 'link'], links: links(5) })).toEqual({ stars: 3, right: 5 });
    expect(rateCafe({ flags: ['sender', 'deadline', 'grammar', 'link'], links: links(6) }).stars).toBe(3);
  });
  it('2 stars: 3+ flags and 4+ links right', () => {
    expect(rateCafe({ flags: ['sender', 'deadline', 'grammar'], links: links(6) }).stars).toBe(2);
    expect(rateCafe({ flags: ['sender', 'deadline', 'grammar', 'link'], links: links(4) }).stars).toBe(2);
  });
  it('1 star otherwise', () => {
    expect(rateCafe({ flags: ['sender', 'deadline'], links: links(6) }).stars).toBe(1);
    expect(rateCafe({ flags: ['sender', 'deadline', 'grammar', 'link'], links: links(3) }).stars).toBe(1);
    expect(rateCafe({ flags: [], links: [] })).toEqual({ stars: 1, right: 0 });
  });
  it('knows which links are safe', () => {
    expect(LINKS.map((l) => l.safe)).toEqual([true, false, false, true, false, true]);
  });
});

describe('rateBank (Chapter 5)', () => {
  it('is 1 plus one per first-try check', () => {
    expect(rateBank({ goalFirstTry: false, securityFirstTry: false })).toBe(1);
    expect(rateBank({ goalFirstTry: true, securityFirstTry: false })).toBe(2);
    expect(rateBank({ goalFirstTry: false, securityFirstTry: true })).toBe(2);
    expect(rateBank({ goalFirstTry: true, securityFirstTry: true })).toBe(3);
  });
});

describe('ratePayslip (Chapter 6)', () => {
  it('3 with no mistakes, 2 with up to two, 1 otherwise', () => {
    expect([0, 1, 2, 3, 4, 15, 99].map(ratePayslip)).toEqual([3, 2, 2, 1, 1, 1, 1]);
  });
});

describe('XP tables', () => {
  it('xpForStars: 0 for no stars, else 10 + 10 per star', () => {
    expect([0, 1, 2, 3].map(xpForStars)).toEqual([0, 20, 30, 40]);
  });
  it('xpForWeek and xpForCafe: 20 per star', () => {
    expect([0, 1, 2, 3].map(xpForWeek)).toEqual([0, 20, 40, 60]);
    expect([0, 1, 2, 3].map(xpForCafe)).toEqual([0, 20, 40, 60]);
  });
});

describe('finalStats', () => {
  it('hardcodes saved and scams; accuracy is total stars over 18', () => {
    expect(finalStats({ stars: {}, badges: [] })).toEqual({ saved: 1500, scams: 4, accuracy: 0, badges: [] });
    expect(finalStats({ stars: { grocery: 3, home: 3, cafe: 3, mall: 3, bank: 3, townhall: 3 }, badges: ALL_BADGES }).accuracy).toBe(100);
    expect(finalStats({ stars: { grocery: 3, home: 2, cafe: 1, mall: 3, bank: 1 }, badges: [] }).accuracy).toBe(56);
  });
  it('lists only the eight known badges, in chapter order', () => {
    expect(finalStats({ stars: {}, badges: ['Tax Aware', 'Smart Shopper', 'Made Up'] }).badges).toEqual(['Smart Shopper', 'Tax Aware']);
  });
  it('tolerates a game without stars or badges', () => {
    expect(finalStats({})).toEqual({ saved: 1500, scams: 4, accuracy: 0, badges: [] });
  });
});
