/**
 * Outbound port: new identifiers for players.
 *
 * @typedef {object} IdGenerator
 * @property {() => string} newId  A new, unique, lowercase RFC 4122 UUID.
 */
export const ID_GENERATOR = Object.freeze({ name: 'IdGenerator', methods: ['newId'] });
