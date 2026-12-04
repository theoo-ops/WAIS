import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, SETTINGS_KEY, createMusic, volumeToGain } from '../src/audio/createMusic.js';
import { BARS, CHORDS, MELODY, STEPS_PER_BAR, noteLength } from '../src/audio/song.js';
import { memoryStorage } from './memoryStorage.js';

/** Just enough of the Web Audio API to see what the music schedules. */
function fakeAudio() {
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() });
  const ctx = {
    currentTime: 0,
    destination: {},
    oscillators: [],
    resume: vi.fn(),
    createGain() { return { gain: param(), connect: (n) => n }; },
    createOscillator() {
      const o = { type: '', frequency: param(), connect: (n) => n, start: vi.fn(), stop: vi.fn() };
      ctx.oscillators.push(o);
      return o;
    },
  };
  return ctx;
}

function setup(seed = {}) {
  const storage = memoryStorage(seed);
  const ctx = fakeAudio();
  const timers = [];
  const createContext = vi.fn(() => ctx);
  const music = createMusic({ storage, createContext, setTimer: (fn) => { timers.push(fn); return timers.length; }, clearTimer: vi.fn() });
  return { music, ctx, storage, timers, createContext };
}

describe('the song', () => {
  it('has a melody row and a chord for every bar, eight eighths each', () => {
    expect(BARS).toBe(16);
    expect(CHORDS).toHaveLength(BARS);
    expect(MELODY.every((bar) => bar.length === STEPS_PER_BAR)).toBe(true);
  });
  it('holds a note until the next one, at most a half note', () => {
    expect(noteLength(0)).toBe(2); // E, rest, G
    expect(noteLength(4)).toBe(1); // A then G
    expect(noteLength(15 * 8)).toBe(4); // the last C rings for a half note
  });
});

describe('music settings', () => {
  it('defaults to on at 50% and saves every change', () => {
    const { music, storage } = setup();
    expect(music.getState()).toMatchObject(DEFAULT_SETTINGS);
    music.setVolume(0.8);
    music.setMusicOn(false);
    expect(JSON.parse(storage.getItem(SETTINGS_KEY))).toEqual({ musicOn: false, musicVolume: 0.8 });
    expect(setup({ [SETTINGS_KEY]: storage.getItem(SETTINGS_KEY) }).music.getState()).toMatchObject({ musicOn: false, musicVolume: 0.8 });
  });
  it('clamps the volume and survives a corrupt save', () => {
    const { music } = setup({ [SETTINGS_KEY]: '{oops' });
    expect(music.getState()).toMatchObject(DEFAULT_SETTINGS);
    music.setVolume(7);
    expect(music.getState().musicVolume).toBe(1);
    music.setVolume(-1);
    expect(music.getState().musicVolume).toBe(0);
    expect(setup({ [SETTINGS_KEY]: '{"musicOn":"yes","musicVolume":"loud"}' }).music.getState()).toMatchObject(DEFAULT_SETTINGS);
  });
  it('maps volume to a gentle gain curve', () => {
    expect([0, 0.5, 1].map(volumeToGain)).toEqual([0, 0.15, 0.6]);
  });
});

describe('playback', () => {
  it('plays nothing until a user gesture unlocks audio', () => {
    const { music, createContext } = setup();
    expect(createContext).not.toHaveBeenCalled();
    expect(music.getState().playing).toBe(false);
  });
  it('unlock starts the loop; the scheduler keeps adding notes ahead of time', () => {
    const { music, ctx, timers, createContext } = setup();
    music.unlock();
    music.unlock();
    expect(createContext).toHaveBeenCalledTimes(1);
    expect(music.getState().playing).toBe(true);
    const first = ctx.oscillators.length;
    expect(first).toBeGreaterThan(0); // bar 1: melody, bass and the chord pad
    ctx.currentTime = 2;
    timers[0]();
    expect(ctx.oscillators.length).toBeGreaterThan(first);
  });
  it('does not start when the music is off, and stops when switched off', () => {
    const off = setup({ [SETTINGS_KEY]: JSON.stringify({ musicOn: false, musicVolume: 0.5 }) });
    off.music.unlock();
    expect(off.music.getState().playing).toBe(false);
    const { music } = setup();
    music.unlock();
    music.setMusicOn(false);
    expect(music.getState().playing).toBe(false);
    music.setMusicOn(true);
    expect(music.getState().playing).toBe(true);
  });
  it('pauses while the tab is hidden', () => {
    const { music } = setup();
    music.unlock();
    music.setHidden(true);
    expect(music.getState().playing).toBe(false);
    music.setHidden(false);
    expect(music.getState().playing).toBe(true);
  });
  it('without Web Audio, settings still work and nothing throws', () => {
    const music = createMusic({ storage: memoryStorage(), createContext: () => null });
    music.unlock();
    music.setVolume(0.3);
    expect(music.getState()).toMatchObject({ playing: false, musicVolume: 0.3 });
  });
});
