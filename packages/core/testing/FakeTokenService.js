/** A TokenService with predictable tokens for tests: tok-1, tok-2, ... hashed as 'hash:<token>'. */
export class FakeTokenService {
  #n = 0;
  async issue() {
    this.#n += 1;
    const token = `tok-${this.#n}`;
    return { token, hash: `hash:${token}` };
  }
  async verify(token, hash) { return `hash:${token}` === hash; }
}
