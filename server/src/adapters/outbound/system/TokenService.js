import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * TokenService port on Node's crypto: 256-bit random tokens (base64url), stored as SHA-256 hex. A fast hash is
 * right here (unlike passwords): the token is long and random, so it cannot be guessed or brute-forced.
 */
export class NodeTokenService {
  async issue() {
    const token = randomBytes(32).toString('base64url');
    return { token, hash: sha256(token) };
  }

  async verify(token, hash) {
    if (typeof token !== 'string' || typeof hash !== 'string' || hash.length !== 64) return false;
    const a = Buffer.from(sha256(token), 'hex');
    const b = Buffer.from(hash, 'hex');
    return a.length === b.length && timingSafeEqual(a, b); // constant time: no timing hints
  }
}

const sha256 = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
