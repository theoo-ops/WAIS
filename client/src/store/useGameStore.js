import { useSyncExternalStore } from 'react';

/** Subscribes a component to the game store (React's built-in external-store hook; no state library). */
export const useGameStore = (store) => useSyncExternalStore(store.subscribe, store.getState, store.getState);
