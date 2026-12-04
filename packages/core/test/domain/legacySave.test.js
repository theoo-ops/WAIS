import { describe, expect, it } from 'vitest';
import { ValidationError, blankProgress, progressFromLegacySave } from '../../index.js';

const save = (over = {}) => ({
  player: { name: 'Ana', avatar: 'girl' }, xp: 100, wallet: 290, stars: { grocery: 3, home: 2 }, caught: { rice: 1, eggs: 2, soap: 3, busfare: 2 },
  wants: [], badges: ['Smart Shopper', 'Budget Master'], unlocked: ['grocery', 'home', 'cafe'], completed: ['grocery', 'home'],
  tripBudget: 500, weekBudget: 336, envelopes: { food: 80, transport: 70, savings: 100, fun: 40 }, villain: null, brokeSeen: false,
  lastPlayed: Date.UTC(2026, 0, 1), ...over,
});

describe('progressFromLegacySave', () => {
  it('turns a current save into a player and a new aggregate', () => {
    const { player, progress } = progressFromLegacySave(save(), 'p1');
    expect(player).toEqual({ name: 'Ana', avatar: 'girl' });
    expect(progress).toMatchObject({ playerId: 'p1', version: 0, xp: 100, wallet: 290, tripBudget: 500, weekBudget: 336, stars: { grocery: 3, home: 2 }, lastPlayed: Date.UTC(2026, 0, 1) });
  });
  it('runs migrate(): old saves without completed restart at the right place', () => {
    const old = save({ completed: undefined, unlocked: ['grocery', 'townhall'], stars: { grocery: 1 } });
    delete old.completed;
    expect(progressFromLegacySave(old, 'p1').progress).toMatchObject({ completed: ['grocery'], unlocked: ['grocery', 'home'] });
  });
  it('fills missing fields from BLANK', () => {
    const { progress } = progressFromLegacySave({ player: { name: 'Ana', avatar: 'boy' }, completed: [] }, 'p1');
    expect(progress).toEqual({ ...blankProgress('p1') });
  });
  it.each([
    ['not an object', 'hello'],
    ['no player name', save({ player: { name: '', avatar: 'girl' } })],
    ['a 15-character name', save({ player: { name: 'x'.repeat(15), avatar: 'girl' } })],
    ['an unknown avatar', save({ player: { name: 'Ana', avatar: 'dragon' } })],
    ['a negative wallet', save({ wallet: -5 })],
    ['stars above 3', save({ stars: { grocery: 9 } })],
    ['an unknown badge', save({ badges: ['Hacker'] })],
    ['unknown places', save({ unlocked: ['grocery', 'moon'] })],
    ['a completed place that is locked', save({ completed: ['grocery', 'home', 'bank'] })],
    ['a string xp', save({ xp: '100' })],
  ])('rejects %s', (_, input) => {
    expect(() => progressFromLegacySave(input, 'p1')).toThrow(ValidationError);
  });
});
