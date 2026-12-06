/**
 * Outbound port: player tokens, the secret that proves a request comes from the player's own device.
 * Optional: a deployment without it (the browser-only mode) has no tokens to check.
 *
 * @typedef {object} TokenService
 * @property {() => Promise<{ token: string, hash: string }>} issue
 *   A new random secret (at least 128 bits) and the hash to store. Only the hash is ever stored.
 * @property {(token: string, hash: string) => Promise<boolean>} verify
 *   Whether the token matches the stored hash (compared in constant time).
 */
export const TOKEN_SERVICE = Object.freeze({ name: 'TokenService', methods: ['issue', 'verify'] });
