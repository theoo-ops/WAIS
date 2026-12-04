/*
 * How screens play sound effects without knowing about the audio engine: App provides audio.play through this
 * context, and a screen calls `const play = useSound(); play('good')`. Without a provider (tests, Storybook-like
 * renders) it is a silent no-op.
 */
import { createContext, useContext, useEffect, useRef } from 'react';

const SoundContext = createContext(() => {});

export const SoundProvider = SoundContext.Provider;

/** The play(name, options) function for sound effects. */
export const useSound = () => useContext(SoundContext);

/**
 * A phone buzzing in step with its shake animation: one buzz of `durationSec` now, then one every `periodMs`
 * (the animation's cycle), at most `times` buzzes, stopping when the component unmounts.
 */
export function useBuzz({ periodMs, durationSec, times = 4 }) {
  const play = useSound();
  const playRef = useRef(play);
  playRef.current = play;
  useEffect(() => {
    let count = 0;
    const once = () => {
      count += 1;
      playRef.current('buzz', { duration: durationSec });
      if (count >= times) clearInterval(id);
    };
    const id = setInterval(once, periodMs);
    once();
    return () => clearInterval(id);
  }, [periodMs, durationSec, times]);
}
