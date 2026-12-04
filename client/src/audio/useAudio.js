import { useSyncExternalStore } from 'react';

/** Subscribes a component to the audio store's settings. */
export const useAudio = (audio) => useSyncExternalStore(audio.subscribe, audio.getState, audio.getState);
