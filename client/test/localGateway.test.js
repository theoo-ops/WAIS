import { beforeEach, describe, expect, it } from 'vitest';
import { playerRepositoryContract, progressRepositoryContract } from '@wais/core/testing';
import { createLocalProgressGateway } from '../src/adapters/LocalProgressGateway.js';
import { LocalStoragePlayerRepository, LocalStorageProgressRepository } from '../src/adapters/localStorage/repositories.js';
import { memoryStorage } from './memoryStorage.js';

const t = { describe, it, expect, beforeEach };
playerRepositoryContract(t, async () => new LocalStoragePlayerRepository(memoryStorage()), 'LocalStoragePlayerRepository');
progressRepositoryContract(t, async () => { const s = memoryStorage(); return { players: new LocalStoragePlayerRepository(s), progress: new LocalStorageProgressRepository(s) }; }, 'LocalStorageProgressRepository');

const SAFE = [true, false, false, true, false, true];
const RUNS = {
  grocery: { caught: { rice: 1, eggs: 2, soap: 3, busfare: 2 }, wants: [] },
  home: { start: { food: 166, transport: 50, savings: 50, fun: 70 }, choices: ['transport', 'food', 'fun', 'food', 'food', null, null] },
  cafe: { flags: ['sender', 'deadline', 'grammar', 'link'], links: SAFE.map((saysSafe, i) => ({ i, saysSafe })) },
  mall: { shop: 'B' }, bank: { goalFirstTry: true, securityFirstTry: true }, townhall: { mistakes: 0 },
};

describe('LocalProgressGateway', () => {
  it('plays the whole game on localStorage with the core use cases, and survives a "refresh"', async () => {
    const storage = memoryStorage();
    const gw = createLocalProgressGateway({ storage });
    const { player } = await gw.createPlayer({ name: 'Ana', avatar: 'girl' });
    for (const place of Object.keys(RUNS)) await gw.submitResult({ id: player.id }, place, RUNS[place]);
    const reopened = createLocalProgressGateway({ storage }); // a new page load
    const { progress } = await reopened.startSession({ id: player.id });
    expect(progress.completed).toEqual(['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall']);
    expect((await reopened.getFinalStats({ id: player.id })).accuracy).toBe(100);
  });
  it('forgetPlayer removes the player and its progress from this browser', async () => {
    const storage = memoryStorage();
    const gw = createLocalProgressGateway({ storage });
    const { player } = await gw.createPlayer({ name: 'Ana', avatar: 'girl' });
    gw.forgetPlayer({ id: player.id });
    await new Promise((r) => setTimeout(r, 0));
    await expect(gw.getProgress({ id: player.id })).rejects.toMatchObject({ status: 404 });
    expect(JSON.stringify([storage.getItem('wais-local-players-v1'), storage.getItem('wais-local-progress-v1')])).not.toContain('Ana');
  });
  it('turns domain errors into the same rejected GatewayErrors the API gives', async () => {
    const gw = createLocalProgressGateway({ storage: memoryStorage() });
    const { player } = await gw.createPlayer({ name: 'Ana', avatar: 'girl' });
    await expect(gw.submitResult({ id: player.id }, 'bank', RUNS.bank)).rejects.toMatchObject({ kind: 'rejected', status: 409, code: 'PLACE_LOCKED' });
    await expect(gw.submitResult({ id: player.id }, 'grocery', { caught: {}, wants: [] })).rejects.toMatchObject({ kind: 'rejected', status: 422 });
    await expect(gw.getProgress({ id: 'nobody' })).rejects.toMatchObject({ kind: 'rejected', status: 404 });
    await expect(gw.submitResult({ id: player.id }, 'toString', {})).rejects.toMatchObject({ kind: 'rejected', status: 404 });
  });
});
