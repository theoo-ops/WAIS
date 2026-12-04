/**
 * The client's port to wherever progress lives. Two adapters implement it:
 *   HttpProgressGateway  - the Express API (server-authoritative)
 *   LocalProgressGateway - the same @wais/core use cases, in this browser, on localStorage
 * main.jsx picks one from VITE_GATEWAY; nothing else in the client knows which.
 *
 * @typedef {import('@wais/core').toProgressDTO extends (...a: any) => infer R ? R : object} ProgressDTO
 * @typedef {{ id: string, name: string, avatar: 'boy'|'girl' }} PlayerDTO
 *
 * @typedef {object} ProgressGateway
 * @property {(input: { name: string, avatar: string }) => Promise<{ player: PlayerDTO, progress: ProgressDTO }>} createPlayer
 * @property {(save: object) => Promise<{ player: PlayerDTO, progress: ProgressDTO }>} importLegacySave
 * @property {(playerId: string) => Promise<{ progress: ProgressDTO, welcomeBack: boolean }>} startSession
 * @property {(playerId: string) => Promise<ProgressDTO>} getProgress
 * @property {(playerId: string, place: string, input: object) => Promise<{ facts: object, progress: ProgressDTO }>} submitResult
 * @property {(playerId: string) => Promise<ProgressDTO>} dismissBrokeEvent
 * @property {(playerId: string) => Promise<object>} getFinalStats
 * @property {(playerId: string) => void} markSeen  Fire-and-forget; must work while the page is closing.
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

export const GATEWAY_METHODS = ['createPlayer', 'importLegacySave', 'startSession', 'getProgress', 'submitResult', 'dismissBrokeEvent', 'getFinalStats', 'markSeen'];
