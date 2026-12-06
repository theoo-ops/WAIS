import { ValidationError } from './errors.js';

/** Same limit as the name input (maxLength=14, counted in UTF-16 code units), the HTTP schema and the DB check. */
export const NAME_MAX = 14;
export const AVATARS = Object.freeze(['boy', 'girl']);

/** Trims and collapses inner whitespace, exactly like the Character screen does before confirming. */
export const normalizeName = (raw) => String(raw).trim().replace(/\s+/g, ' ');

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f-\u009f]/;

/** Returns the normalized name, or throws a ValidationError. */
export function validateName(raw) {
  if (typeof raw !== 'string') throw new ValidationError('name must be a string', { field: 'name' });
  const name = normalizeName(raw);
  if (name.length < 1 || name.length > NAME_MAX) throw new ValidationError(`name must be 1 to ${NAME_MAX} characters`, { field: 'name' });
  if (CONTROL.test(name)) throw new ValidationError('name must not contain control characters', { field: 'name' });
  return name;
}

export function validateAvatar(avatar) {
  if (!AVATARS.includes(avatar)) throw new ValidationError(`avatar must be one of: ${AVATARS.join(', ')}`, { field: 'avatar' });
  return avatar;
}

/**
 * tokenHash: the fingerprint (hash) of the player's secret token, or null for a player made before tokens
 * existed (that player claims one at its next session). The token itself is never stored.
 * @typedef {{ id: string, name: string, avatar: 'boy'|'girl', createdAt: number, tokenHash: string|null }} Player
 * @returns {Player}
 */
export function createPlayer({ id, name, avatar, createdAt, tokenHash = null }) {
  return Object.freeze({ id, name: validateName(name), avatar: validateAvatar(avatar), createdAt, tokenHash });
}
