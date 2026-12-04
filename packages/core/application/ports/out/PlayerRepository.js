/**
 * Outbound port: where players are kept.
 *
 * @typedef {import('../../../domain/player.js').Player} Player
 *
 * @typedef {object} PlayerRepository
 * @property {(id: string) => Promise<Player|null>} findById  The player, or null.
 * @property {(player: Player) => Promise<Player>} create      Stores a new player. Ids are never reused.
 */
export const PLAYER_REPOSITORY = Object.freeze({ name: 'PlayerRepository', methods: ['findById', 'create'] });
