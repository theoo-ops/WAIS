import { describe, expect, it } from 'vitest';
import { NAME_MAX, ValidationError, createPlayer, normalizeName, validateName } from '../../index.js';

describe('player names', () => {
  it('allows 1 to 14 characters, the same as the name input', () => {
    expect(NAME_MAX).toBe(14);
    expect(validateName('A')).toBe('A');
    expect(validateName('Maximilianaaaa')).toHaveLength(14);
    expect(() => validateName('Maximilianaaaab')).toThrow(ValidationError);
  });
  it('trims and collapses whitespace like the Character screen', () => {
    expect(normalizeName('  Ana   Liza  ')).toBe('Ana Liza');
    expect(() => validateName('    ')).toThrow(ValidationError);
  });
  it('accepts accents, non-Latin scripts and emoji', () => {
    for (const name of ['Zoë', 'José María', '李小龍', 'Ангелина', 'محمد', '🐱🐶', 'Nguyễn Thị']) expect(validateName(name)).toBe(name);
  });
  it('counts UTF-16 code units, like maxLength: seven emoji fit, eight do not', () => {
    expect(validateName('😀'.repeat(7))).toHaveLength(14);
    expect(() => validateName('😀'.repeat(8))).toThrow(ValidationError);
  });
  it('rejects control characters and non-strings', () => {
    expect(() => validateName('Ana\u0000')).toThrow(ValidationError);
    expect(() => validateName('A\u0007B')).toThrow(ValidationError);
    expect(() => validateName(42)).toThrow(ValidationError);
  });
  it('createPlayer validates the avatar', () => {
    expect(createPlayer({ id: 'x', name: 'Ana', avatar: 'girl', createdAt: 1 })).toEqual({ id: 'x', name: 'Ana', avatar: 'girl', createdAt: 1, tokenHash: null });
    expect(() => createPlayer({ id: 'x', name: 'Ana', avatar: 'cat', createdAt: 1 })).toThrow(ValidationError);
  });
});
