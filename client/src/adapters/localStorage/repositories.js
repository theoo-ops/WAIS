/*
 * The core's PlayerRepository and ProgressRepository on window.localStorage (or anything with the same
 * getItem/setItem API). Same rules as the Postgres adapter, optimistic concurrency included.
 */
import { ConcurrencyError } from '@wais/core';

const PLAYERS = 'wais-local-players-v1';
const PROGRESS = 'wais-local-progress-v1';

const readMap = (storage, key) => {
  try { return JSON.parse(storage.getItem(key)) ?? {}; } catch { return {}; }
};
const writeMap = (storage, key, map) => storage.setItem(key, JSON.stringify(map));

export class LocalStoragePlayerRepository {
  constructor(storage) { this.storage = storage; }

  async findById(id) {
    return structuredClone(readMap(this.storage, PLAYERS)[id] ?? null);
  }

  async create(player) {
    const all = readMap(this.storage, PLAYERS);
    if (all[player.id]) throw new Error(`player ${player.id} already exists`);
    all[player.id] = player;
    writeMap(this.storage, PLAYERS, all);
    return structuredClone(player);
  }

  async setTokenHash(id, tokenHash) {
    const all = readMap(this.storage, PLAYERS);
    if (!all[id] || all[id].tokenHash) return;
    all[id] = { ...all[id], tokenHash };
    writeMap(this.storage, PLAYERS, all);
  }

  /** Removes a player and its progress (Not you? / New game on a shared computer). */
  async remove(id) {
    const players = readMap(this.storage, PLAYERS);
    const progress = readMap(this.storage, PROGRESS);
    delete players[id];
    delete progress[id];
    writeMap(this.storage, PLAYERS, players);
    writeMap(this.storage, PROGRESS, progress);
  }
}

export class LocalStorageProgressRepository {
  constructor(storage) { this.storage = storage; }

  async findByPlayerId(playerId) {
    return structuredClone(readMap(this.storage, PROGRESS)[playerId] ?? null);
  }

  async save(progress) {
    const all = readMap(this.storage, PROGRESS);
    const stored = all[progress.playerId];
    if (progress.version === 0 ? stored : stored?.version !== progress.version) throw new ConcurrencyError();
    const saved = { ...structuredClone(progress), version: progress.version + 1 };
    all[progress.playerId] = saved;
    writeMap(this.storage, PROGRESS, all);
    return structuredClone(saved);
  }
}
