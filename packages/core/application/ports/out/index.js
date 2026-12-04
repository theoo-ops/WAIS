import { CLOCK } from './Clock.js';
import { ID_GENERATOR } from './IdGenerator.js';
import { PLAYER_REPOSITORY } from './PlayerRepository.js';
import { PROGRESS_REPOSITORY } from './ProgressRepository.js';

export { CLOCK, ID_GENERATOR, PLAYER_REPOSITORY, PROGRESS_REPOSITORY };

/** Fails fast at wiring time if an adapter does not implement a port. */
export function assertImplements(adapter, port) {
  const missing = port.methods.filter((m) => typeof adapter?.[m] !== 'function');
  if (missing.length) throw new TypeError(`${port.name} adapter is missing: ${missing.join(', ')}`);
  return adapter;
}
