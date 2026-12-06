/* Test doubles for the outbound ports, and the shared port contract suites. Not for production wiring. */
import { InMemoryPlayerRepository } from './InMemoryPlayerRepository.js';
import { InMemoryProgressRepository } from './InMemoryProgressRepository.js';
import { FixedClock } from './FixedClock.js';
import { SequentialIdGenerator } from './SequentialIdGenerator.js';
import { FakeTokenService } from './FakeTokenService.js';

export { InMemoryPlayerRepository, InMemoryProgressRepository, FixedClock, SequentialIdGenerator, FakeTokenService };
export { playerRepositoryContract, progressRepositoryContract } from './contracts.js';

/** A full set of in-memory ports for use-case tests. */
export const createInMemoryDeps = (clock = new FixedClock()) => ({
  players: new InMemoryPlayerRepository(),
  progress: new InMemoryProgressRepository(),
  clock,
  ids: new SequentialIdGenerator(),
  tokens: new FakeTokenService(),
});
