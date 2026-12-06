import { CLOCK, ID_GENERATOR, PLAYER_REPOSITORY, PROGRESS_REPOSITORY, TOKEN_SERVICE, assertImplements } from './ports/out/index.js';
import { makeCreatePlayer } from './use-cases/createPlayer.js';
import { makeStartSession } from './use-cases/startSession.js';
import { makeGetProgress } from './use-cases/getProgress.js';
import { makeSubmitGroceryResult } from './use-cases/submitGroceryResult.js';
import { makeSubmitHomeResult } from './use-cases/submitHomeResult.js';
import { makeSubmitCafeResult } from './use-cases/submitCafeResult.js';
import { makeSubmitMallResult } from './use-cases/submitMallResult.js';
import { makeSubmitBankResult } from './use-cases/submitBankResult.js';
import { makeSubmitTownhallResult } from './use-cases/submitTownhallResult.js';
import { makeDismissBrokeEvent } from './use-cases/dismissBrokeEvent.js';
import { makeMarkSeen } from './use-cases/markSeen.js';
import { makeGetFinalStats } from './use-cases/getFinalStats.js';
import { makeImportLegacySave } from './use-cases/importLegacySave.js';
import { makeAuthenticatePlayer } from './use-cases/authenticatePlayer.js';

export * from './ports/out/index.js';

/**
 * Builds every use case from the four outbound ports. This is not a composition root: callers (the server's
 * config, the client's local adapter, tests) choose the adapters and pass them in.
 *
 * @param {{ players: import('./ports/out/PlayerRepository.js').PlayerRepository,
 *           progress: import('./ports/out/ProgressRepository.js').ProgressRepository,
 *           clock: import('./ports/out/Clock.js').Clock,
 *           ids: import('./ports/out/IdGenerator.js').IdGenerator,
 *           tokens?: import('./ports/out/TokenService.js').TokenService }} deps
 */
export function createUseCases(deps) {
  assertImplements(deps.players, PLAYER_REPOSITORY);
  assertImplements(deps.progress, PROGRESS_REPOSITORY);
  assertImplements(deps.clock, CLOCK);
  assertImplements(deps.ids, ID_GENERATOR);
  if (deps.tokens) assertImplements(deps.tokens, TOKEN_SERVICE); // optional: the browser-only mode has none
  const submitResult = {
    grocery: makeSubmitGroceryResult(deps),
    home: makeSubmitHomeResult(deps),
    cafe: makeSubmitCafeResult(deps),
    mall: makeSubmitMallResult(deps),
    bank: makeSubmitBankResult(deps),
    townhall: makeSubmitTownhallResult(deps),
  };
  return Object.freeze({
    createPlayer: makeCreatePlayer(deps),
    startSession: makeStartSession(deps),
    getProgress: makeGetProgress(deps),
    submitResult: Object.freeze(submitResult),
    dismissBrokeEvent: makeDismissBrokeEvent(deps),
    markSeen: makeMarkSeen(deps),
    getFinalStats: makeGetFinalStats(deps),
    importLegacySave: makeImportLegacySave(deps),
    authenticatePlayer: makeAuthenticatePlayer(deps),
  });
}
