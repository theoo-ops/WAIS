import { describe, expect, it } from 'vitest';
import { AWAY_MS, blankProgress, isWelcomeBack, progressFromDTO, toProgressDTO } from '../../index.js';

describe('progress DTO', () => {
  const player = { id: 'p1', name: 'Ana', avatar: 'girl' };
  it("is shaped exactly like the client's game object, plus brokeEvent", () => {
    expect(toProgressDTO(player, blankProgress('p1'))).toEqual({
      player: { name: 'Ana', avatar: 'girl' }, xp: 0, wallet: 500, stars: {}, caught: { rice: 0, eggs: 0, soap: 0, busfare: 0 }, wants: [],
      badges: [], unlocked: ['grocery'], completed: [], tripBudget: null, weekBudget: null,
      envelopes: { food: 0, transport: 0, savings: 0, fun: 0 }, villain: null, brokeSeen: false, lastPlayed: null, brokeEvent: false,
    });
  });
  it('lists sets in unlock order and computes the broke event', () => {
    const p = { ...blankProgress('p1'), unlocked: ['cafe', 'grocery', 'home'], completed: ['home', 'grocery'], stars: { cafe: 1, grocery: 1, home: 1 } };
    const dto = toProgressDTO(player, p);
    expect(dto.unlocked).toEqual(['grocery', 'home', 'cafe']);
    expect(dto.completed).toEqual(['grocery', 'home']);
    expect(Object.keys(dto.stars)).toEqual(['grocery', 'home', 'cafe']);
    expect(dto.brokeEvent).toBe(true);
    expect(toProgressDTO(player, { ...p, brokeSeen: true }).brokeEvent).toBe(false);
  });
  it('round-trips through progressFromDTO', () => {
    const p = { ...blankProgress('p1'), xp: 40, stars: { grocery: 3 }, badges: ['Smart Shopper'] };
    expect(progressFromDTO(toProgressDTO(player, p), 'p1')).toEqual(p);
  });
});

describe('welcome back', () => {
  it('needs a lastPlayed at least 24 hours ago', () => {
    const now = Date.UTC(2026, 5, 1);
    expect(isWelcomeBack({ lastPlayed: null }, now)).toBe(false);
    expect(isWelcomeBack({ lastPlayed: now - AWAY_MS + 1 }, now)).toBe(false);
    expect(isWelcomeBack({ lastPlayed: now - AWAY_MS }, now)).toBe(true);
  });
});
