/*
 * Game audio and its settings: the background music (the original loop in song.js), the button-press sound and
 * the mini-game sound effects (play(name)),
 * both synthesized with the Web Audio API (no audio files). Keeps { musicOn, musicVolume, sfxOn, sfxVolume } in
 * localStorage. A tiny external store, like the game store:
 * subscribe / getState for React's useSyncExternalStore.
 *
 * Browsers block sound until the player interacts, so nothing plays before unlock() (main.jsx calls it on the
 * first click or key press). The music pauses while the tab is hidden.
 */
import { CHORDS, MELODY, STEPS_PER_BAR, TEMPO_BPM, TOTAL_STEPS, midiToHz, noteLength } from './song.js';

export const SETTINGS_KEY = 'wais-settings-v1';
export const DEFAULT_SETTINGS = Object.freeze({ musicOn: true, musicVolume: 0.5, sfxOn: true, sfxVolume: 0.5 });
const SAVED = Object.keys(DEFAULT_SETTINGS);
/** Presses closer together than this make one sound (rapid taps, or pointerdown plus a synthetic click). */
const PRESS_GAP_SEC = 0.04;

const STEP_SEC = 60 / TEMPO_BPM / 2; // one eighth note
const LOOKAHEAD_SEC = 0.15;
const TICK_MS = 40;
const FADE_SEC = 0.6;
const MELODY_FLAT = MELODY.flat();

const clamp01 = (v) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : DEFAULT_SETTINGS.musicVolume));
/** Perceived loudness grows roughly with the square of the gain; 0.6 keeps the top end gentle. */
export const volumeToGain = (v) => clamp01(v) ** 2 * 0.6;

/**
 * @param {{ storage?: Storage, createContext?: () => AudioContext | null, setTimer?: typeof setInterval,
 *           clearTimer?: typeof clearInterval }} [deps]
 */
export function createAudio({
  storage = globalThis.localStorage,
  createContext = () => {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    return Ctx ? new Ctx() : null;
  },
  setTimer = (fn, ms) => setInterval(fn, ms),
  clearTimer = (id) => clearInterval(id),
} = {}) {
  const read = () => {
    try {
      const s = JSON.parse(storage.getItem(SETTINGS_KEY));
      return {
        musicOn: typeof s?.musicOn === 'boolean' ? s.musicOn : DEFAULT_SETTINGS.musicOn,
        musicVolume: s && 'musicVolume' in s ? clamp01(s.musicVolume) : DEFAULT_SETTINGS.musicVolume,
        sfxOn: typeof s?.sfxOn === 'boolean' ? s.sfxOn : DEFAULT_SETTINGS.sfxOn,
        sfxVolume: s && 'sfxVolume' in s ? clamp01(s.sfxVolume) : DEFAULT_SETTINGS.sfxVolume,
      };
    } catch { return { ...DEFAULT_SETTINGS }; }
  };

  let state = { ...read(), playing: false };
  const listeners = new Set();
  let ctx = null;
  let master = null; // music output (fades with the music switch)
  let sfx = null; // sound-effect output, separate so music off does not silence presses
  let lastPress = -Infinity;
  let timer = null;
  let step = 0;
  let nextTime = 0;
  let hidden = false;

  function set(patch) {
    state = { ...state, ...patch };
    try { storage.setItem(SETTINGS_KEY, JSON.stringify(Object.fromEntries(SAVED.map((k) => [k, state[k]])))); } catch { /* not saved, still works */ }
    listeners.forEach((l) => l());
  }

  /* ---------- voices ---------- */

  function tone({ freq, type, start, length, level, attack = 0.01, release = 0.08 }) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    env.gain.setValueAtTime(0, start);
    env.gain.linearRampToValueAtTime(level, start + attack);
    env.gain.setValueAtTime(level, Math.max(start + attack, start + length - release));
    env.gain.linearRampToValueAtTime(0, start + length);
    osc.connect(env).connect(master);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  function scheduleStep(s, t) {
    const bar = Math.floor(s / STEPS_PER_BAR) % CHORDS.length;
    const inBar = s % STEPS_PER_BAR;
    const chord = CHORDS[bar];
    const note = MELODY_FLAT[s];
    if (note !== null) tone({ freq: midiToHz(note), type: 'triangle', start: t, length: noteLength(s) * STEP_SEC * 0.9, level: 0.16 });
    if (inBar === 0 || inBar === 4) { // bass on beats 1 and 3: root, then the fifth
      tone({ freq: midiToHz(chord.root + (inBar === 4 ? 7 : 0) - 12 * (chord.root > 47 ? 1 : 0)), type: 'sine', start: t, length: STEP_SEC * 3.6, level: 0.22, release: 0.15 });
    }
    if (inBar === 0) { // soft chord pad across the bar
      chord.triad.forEach((m) => tone({ freq: midiToHz(m), type: 'sine', start: t, length: STEP_SEC * STEPS_PER_BAR, level: 0.035, attack: 0.35, release: 0.5 }));
    }
  }

  function tick() {
    while (nextTime < ctx.currentTime + LOOKAHEAD_SEC) {
      scheduleStep(step, nextTime);
      step = (step + 1) % TOTAL_STEPS;
      nextTime += STEP_SEC;
    }
  }

  /* ---------- transport ---------- */

  function shouldPlay() { return Boolean(ctx) && state.musicOn && !hidden; }

  function start() {
    if (!shouldPlay() || timer !== null) return;
    ctx.resume?.();
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(volumeToGain(state.musicVolume), now + FADE_SEC);
    nextTime = now + 0.05;
    tick();
    timer = setTimer(tick, TICK_MS);
    set({ playing: true });
  }

  function stop() {
    if (timer === null) return;
    clearTimer(timer);
    timer = null;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + FADE_SEC / 2);
    set({ playing: false });
  }

  const sync = () => (shouldPlay() ? start() : stop());

  /* ---------- game sound effects (all on the sfx output) ---------- */

  /** One short note with a quick attack and exponential decay, optionally gliding to another pitch. */
  function blip({ freq, to = null, at = 0, dur = 0.12, type = 'triangle', level = 1 }) {
    const t = ctx.currentTime + at;
    const peak = volumeToGain(state.sfxVolume) * level;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(peak, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env).connect(sfx);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  /** A phone on vibrate: a low motor hum with a fast rattle (amplitude modulation), `dur` seconds long. */
  function buzz(dur) {
    const t = ctx.currentTime;
    const peak = volumeToGain(state.sfxVolume) * 1.1;
    const motor = ctx.createOscillator();
    const filter = ctx.createBiquadFilter ? ctx.createBiquadFilter() : null;
    const rattle = ctx.createOscillator();
    const depth = ctx.createGain();
    const env = ctx.createGain();
    motor.type = 'sawtooth';
    motor.frequency.setValueAtTime(150, t);
    rattle.type = 'square';
    rattle.frequency.setValueAtTime(32, t);
    depth.gain.setValueAtTime(peak * 0.45, t);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(peak * 0.55, t + 0.02);
    env.gain.setValueAtTime(peak * 0.55, t + dur - 0.05);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    rattle.connect(depth).connect(env.gain); // the rattle wobbles the loudness
    if (filter) {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, t);
      motor.connect(filter).connect(env);
    } else {
      motor.connect(env);
    }
    env.connect(sfx);
    for (const o of [motor, rattle]) { o.start(t); o.stop(t + dur + 0.02); }
  }

  /** The game's sound effects, by name. Notes are in Hz (C6 = 1047). */
  const RECIPES = {
    good: () => { blip({ freq: 1047, dur: 0.1 }); blip({ freq: 1568, at: 0.07, dur: 0.16 }); }, // ding: C6 then G6
    bad: () => blip({ freq: 220, to: 150, dur: 0.22, type: 'square', level: 0.45 }), // soft low "bonk"
    coin: () => { blip({ freq: 988, dur: 0.06, type: 'square', level: 0.4 }); blip({ freq: 1319, at: 0.05, dur: 0.18, type: 'square', level: 0.4 }); },
    tick: () => blip({ freq: 1400, dur: 0.035, type: 'square', level: 0.3 }),
    timeUp: () => [784, 659, 523].forEach((f, k) => blip({ freq: f, at: k * 0.14, dur: 0.18 })), // G5 E5 C5
    // one rising note per star (they pop in 150 ms apart on the Result screen), ending on a held note
    win: ({ stars = 3 } = {}) => [523, 659, 784, 1047].slice(0, stars + 1).forEach((f, k) => blip({ freq: f, at: k * 0.15, dur: k === stars ? 0.4 : 0.16 })),
    lose: () => { blip({ freq: 392, dur: 0.22 }); blip({ freq: 330, at: 0.2, dur: 0.38 }); }, // G4 then E4
    message: () => { blip({ freq: 1175, dur: 0.07, level: 0.7 }); blip({ freq: 1568, at: 0.08, dur: 0.1, level: 0.7 }); },
    unlock: () => [1047, 1319, 1568, 2093].forEach((f, k) => blip({ freq: f, at: k * 0.06, dur: 0.14, level: 0.6 })),
    buzz: ({ duration = 0.5 } = {}) => buzz(duration),
  };
  const SOUND_NAMES = Object.freeze(Object.keys(RECIPES));

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getState: () => state,

    /** Call from a user gesture: creates the audio context (once) and starts the music if it is on. */
    unlock() {
      if (!ctx) {
        try { ctx = createContext(); } catch { ctx = null; }
        if (!ctx) return; // no Web Audio: the settings still work, there is just no sound
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
        sfx = ctx.createGain();
        sfx.gain.value = 1;
        sfx.connect(ctx.destination);
      }
      sync();
    },

    setMusicOn(on) {
      set({ musicOn: Boolean(on) });
      sync();
    },

    setVolume(v) {
      set({ musicVolume: clamp01(v) });
      if (timer !== null) master.gain.setTargetAtTime(volumeToGain(state.musicVolume), ctx.currentTime, 0.05);
    },

    setSfxOn(on) {
      set({ sfxOn: Boolean(on) });
    },

    setSfxVolume(v) {
      set({ sfxVolume: clamp01(v) });
    },

    /**
     * The button-press sound: a soft, quick upward "pop" (about 90 ms). The pitch varies slightly each time so
     * repeated taps do not sound mechanical. Silent until audio is unlocked, and when effects are off or at 0%.
     */
    press() {
      if (!ctx || !state.sfxOn || state.sfxVolume === 0) return;
      const t = ctx.currentTime;
      if (t - lastPress < PRESS_GAP_SEC) return;
      lastPress = t;
      const pitch = 1 + (Math.random() - 0.5) * 0.06;
      const level = volumeToGain(state.sfxVolume) * 1.2;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(540 * pitch, t);
      osc.frequency.exponentialRampToValueAtTime(820 * pitch, t + 0.05);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(level, t + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      osc.connect(env).connect(sfx);
      osc.start(t);
      osc.stop(t + 0.1);
    },

    /** Every sound effect play() knows. */
    sounds: SOUND_NAMES,

    /**
     * A game sound effect by name ('good', 'bad', 'coin', 'tick', 'timeUp', 'win', 'lose', 'message', 'unlock',
     * 'buzz'), with optional settings ({ stars } for 'win', { duration } for 'buzz'). Silent until audio is
     * unlocked, and when effects are off or at 0%. Unknown names are ignored.
     */
    play(name, options) {
      if (!ctx || !state.sfxOn || state.sfxVolume === 0 || !Object.hasOwn(RECIPES, name)) return;
      try { RECIPES[name](options); } catch { /* a sound must never break the game */ }
    },

    /** The page was hidden or shown again. */
    setHidden(isHidden) {
      hidden = Boolean(isHidden);
      sync();
    },
  };
}
