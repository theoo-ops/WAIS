/**
 * The client's port to wherever progress lives. Two adapters implement it:
 *   HttpProgressGateway  - the Express API (server-authoritative)
 *   LocalProgressGateway - the same @wais/core use cases, in this browser, on localStorage
 * main.jsx picks one from VITE_GATEWAY; nothing else in the client knows which.
 *
 * @typedef {import('@wais/core').toProgressDTO extends (...a: any) => infer R ? R : object} ProgressDTO
 * @typedef {{ id: string, name: string, avatar: 'boy'|'girl' }} PlayerDTO
 *
 * A player is reached with its id and its secret token (handed out once, by createPlayer, importLegacySave, or
 * startSession for a player saved before tokens existed). The id alone is not enough: the API answers 401.
 * @typedef {{ id: string, token: string|null }} PlayerKey
 *
 * @typedef {object} ProgressGateway
 * @property {(input: { name: string, avatar: string }) => Promise<{ player: PlayerDTO, progress: ProgressDTO, token: string|null }>} createPlayer
 * @property {(save: object) => Promise<{ player: PlayerDTO, progress: ProgressDTO, token: string|null }>} importLegacySave
 * @property {(key: PlayerKey) => Promise<{ progress: ProgressDTO, welcomeBack: boolean, token: string|null }>} startSession
 *           token: a new one only when this player had none yet
 * @property {(key: PlayerKey) => Promise<ProgressDTO>} getProgress
 * @property {(key: PlayerKey, place: string, input: object) => Promise<{ facts: object, progress: ProgressDTO }>} submitResult
 * @property {(key: PlayerKey) => Promise<ProgressDTO>} dismissBrokeEvent
 * @property {(key: PlayerKey) => Promise<object>} getFinalStats
 * @property {(key: PlayerKey) => void} markSeen  Fire-and-forget; must work while the page is closing.
 * @property {(key: PlayerKey) => void} forgetPlayer  This device is done with the player (shared computers).
 */

/**
 * Every adapter failure is a GatewayError:
 *   kind 'network'  - unreachable or timed out: retry later, nothing was decided
 *   kind 'server'   - 5xx: retry later
 *   kind 'rejected' - 4xx: the request itself was refused (status + code say why); retrying will not help
 */
export class GatewayError extends Error {
  constructor(kind, message, { status = null, code = null, details = null } = {}) {
    super(message);
    this.name = 'GatewayError';
    this.kind = kind;
    this.status = status;
    this.code = code;
    this.details = details;
  }

  get retryable() { return this.kind !== 'rejected'; }
}
