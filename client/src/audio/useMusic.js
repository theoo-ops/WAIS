import { useSyncExternalStore } from 'react';

/** Subscribes a component to the music store's settings. */
export const useMusic = (music) => useSyncExternalStore(music.subscribe, music.getState, music.getState);
