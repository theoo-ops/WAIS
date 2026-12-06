import { DomainError, createUseCases } from '@wais/core';
import { GatewayError } from '../ports/ProgressGateway.js';
import { LocalStoragePlayerRepository, LocalStorageProgressRepository } from './localStorage/repositories.js';

const randomId = () => (globalThis.crypto?.randomUUID
  ? globalThis.crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  }));

/** Same mapping the HTTP adapter's server applies, so the store sees identical errors offline. */
const STATUS = { NOT_FOUND: 404, PLACE_LOCKED: 409, INVARIANT: 409, CONFLICT: 409, INVALID_INPUT: 422 };

/**
 * ProgressGateway that runs the @wais/core use cases in the browser on localStorage: offline and dev mode
 * with exactly the server's rules and no duplicated logic.
 * @param {{ storage?: Storage, clock?: { now(): number }, ids?: { newId(): string } }} [options]
 * @returns {import('../ports/ProgressGateway.js').ProgressGateway}
 */
export function createLocalProgressGateway({ storage = globalThis.localStorage, clock = { now: () => Date.now() }, ids = { newId: randomId } } = {}) {
  const players = new LocalStoragePlayerRepository(storage);
  const progress = new LocalStorageProgressRepository(storage);
  // No TokenService: this browser's own storage is the only copy, so there is nobody else to keep out.
  const uc = createUseCases({
    players,
    progress,
    clock,
    ids,
  });
  const run = async (fn) => {
    try {
      return await fn();
    } catch (err) {
      if (err instanceof DomainError) throw new GatewayError('rejected', err.message, { status: STATUS[err.code] ?? 422, code: err.code, details: err.details ?? null });
      throw new GatewayError('server', err?.message ?? 'Local storage failed');
    }
  };
  return {
    createPlayer: (input) => run(() => uc.createPlayer(input)),
    importLegacySave: (save) => run(() => uc.importLegacySave(save)),
    startSession: ({ id }) => run(() => uc.startSession(id)),
    getProgress: ({ id }) => run(() => uc.getProgress(id)),
    submitResult: async ({ id }, place, input) => {
      const submit = Object.hasOwn(uc.submitResult, place) ? uc.submitResult[place] : null;
      if (!submit) throw new GatewayError('rejected', 'Unknown place', { status: 404, code: 'NOT_FOUND' });
      return run(() => submit(id, input));
    },
    dismissBrokeEvent: ({ id }) => run(() => uc.dismissBrokeEvent(id)),
    getFinalStats: ({ id }) => run(() => uc.getFinalStats(id)),
    markSeen({ id }) { uc.markSeen(id).catch(() => {}); },
    forgetPlayer({ id }) { players.remove(id).catch(() => {}); },
  };
}
