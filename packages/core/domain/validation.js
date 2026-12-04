import { ValidationError } from './errors.js';

export const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const isInt = (v, min = -Infinity, max = Infinity) => Number.isInteger(v) && v >= min && v <= max;

/** Throws a ValidationError naming the offending field when `ok` is false. */
export function check(ok, field, message) {
  if (!ok) throw new ValidationError(message ?? `Invalid ${field}`, { field });
}

/** An object with exactly these keys, each an integer in [min, max(key)]. */
export function checkIntRecord(value, keys, field, min, max) {
  check(isPlainObject(value), field, `${field} must be an object`);
  const got = Object.keys(value);
  check(got.length === keys.length && keys.every((k) => Object.hasOwn(value, k)), field, `${field} must have exactly: ${keys.join(', ')}`);
  for (const k of keys) {
    const hi = typeof max === 'function' ? max(k) : max;
    check(isInt(value[k], min, hi), `${field}.${k}`, `${field}.${k} must be an integer from ${min} to ${hi}`);
  }
}

export const uniq = (list) => new Set(list).size === list.length;
