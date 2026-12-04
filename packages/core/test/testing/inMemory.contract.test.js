import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryPlayerRepository, InMemoryProgressRepository, playerRepositoryContract, progressRepositoryContract } from '../../testing/index.js';

const t = { describe, it, expect, beforeEach };
playerRepositoryContract(t, async () => new InMemoryPlayerRepository(), 'InMemoryPlayerRepository');
progressRepositoryContract(t, async () => ({ players: new InMemoryPlayerRepository(), progress: new InMemoryProgressRepository() }), 'InMemoryProgressRepository');
