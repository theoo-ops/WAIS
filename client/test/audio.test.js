import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, SETTINGS_KEY, createAudio, volumeToGain } from '../src/audio/createAudio.js';
import { BARS, CHORDS, MELODY, STEPS_PER_BAR, noteLength } from '../src/audio/song.js';
import { memoryStorage } from './memoryStorage.js';

/** Just enough of the Web Audio API to see what the music schedules. */
function fakeAudio() {
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), linearRampToValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() });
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
  const music = createAudio({ storage, createContext, setTimer: (fn) => { timers.push(fn); return timers.length; }, clearTimer: vi.fn() });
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
  it('defaults to music and press sounds on at 50%, and saves every change', () => {
    const { music, storage } = setup();
    expect(music.getState()).toMatchObject({ musicOn: true, musicVolume: 0.5, sfxOn: true, sfxVolume: 0.5 });
    music.setVolume(0.8);
    music.setMusicOn(false);
    music.setSfxVolume(0.3);
    music.setSfxOn(false);
    const saved = { musicOn: false, musicVolume: 0.8, sfxOn: false, sfxVolume: 0.3 };
    expect(JSON.parse(storage.getItem(SETTINGS_KEY))).toEqual(saved);
    expect(setup({ [SETTINGS_KEY]: storage.getItem(SETTINGS_KEY) }).music.getState()).toMatchObject(saved);
  });
  it('reads a save from before press sounds existed', () => {
    const { music } = setup({ [SETTINGS_KEY]: JSON.stringify({ musicOn: false, musicVolume: 0.8 }) });
    expect(music.getState()).toMatchObject({ musicOn: false, musicVolume: 0.8, sfxOn: true, sfxVolume: 0.5 });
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
    const music = createAudio({ storage: memoryStorage(), createContext: () => null });
    music.unlock();
    music.setVolume(0.3);
    expect(music.getState()).toMatchObject({ playing: false, musicVolume: 0.3 });
  });
});

describe('press sounds', () => {
  const pressSetup = (settings) => {
    const t = setup(settings ? { [SETTINGS_KEY]: JSON.stringify({ ...DEFAULT_SETTINGS, musicOn: false, ...settings }) } : { [SETTINGS_KEY]: JSON.stringify({ ...DEFAULT_SETTINGS, musicOn: false }) });
    return t;
  };
  it('is silent before audio is unlocked', () => {
    const { music, ctx } = pressSetup();
    music.press();
    expect(ctx.oscillators).toHaveLength(0);
  });
  it('plays one short pop per press, even with the music off', () => {
    const { music, ctx } = pressSetup();
    music.unlock();
    music.press();
    expect(ctx.oscillators).toHaveLength(1);
    const [pop] = ctx.oscillators;
    expect(pop.type).toBe('triangle');
    expect(pop.stop).toHaveBeenCalledWith(expect.closeTo(0.1, 5));
  });
  it('merges presses closer than 40 ms (a tap and its synthetic click)', () => {
    const { music, ctx } = pressSetup();
    music.unlock();
    music.press();
    ctx.currentTime = 0.02;
    music.press();
    expect(ctx.oscillators).toHaveLength(1);
    ctx.currentTime = 0.1;
    music.press();
    expect(ctx.oscillators).toHaveLength(2);
  });
  it('is silent when press sounds are off or at 0%', () => {
    const off = pressSetup({ sfxOn: false });
    off.music.unlock();
    off.music.press();
    expect(off.ctx.oscillators).toHaveLength(0);
    const zero = pressSetup({ sfxVolume: 0 });
    zero.music.unlock();
    zero.music.press();
    expect(zero.ctx.oscillators).toHaveLength(0);
  });
});

describe('mini-game sound effects', () => {
  const quiet = () => setup({ [SETTINGS_KEY]: JSON.stringify({ ...DEFAULT_SETTINGS, musicOn: false }) });

  it('knows every sound the screens use', () => {
    expect(quiet().music.sounds).toEqual(['good', 'bad', 'coin', 'tick', 'timeUp', 'win', 'lose', 'message', 'unlock', 'buzz', 'bark', 'cheer', 'allocate']);
  });
  it('plays each one once unlocked, and stays silent before', () => {
    const { music, ctx } = quiet();
    music.play('good');
    expect(ctx.oscillators).toHaveLength(0);
    music.unlock();
    for (const name of music.sounds) {
      const before = ctx.oscillators.length;
      music.play(name);
      expect(ctx.oscillators.length, name).toBeGreaterThan(before);
    }
  });
  it('the win fanfare has one note per star plus the last', () => {
    const { music, ctx } = quiet();
    music.unlock();
    music.play('win', { stars: 1 });
    expect(ctx.oscillators).toHaveLength(2);
    music.play('win', { stars: 3 });
    expect(ctx.oscillators).toHaveLength(6);
  });
  it('the buzzer is a buzzy motor with a wobble, lasting as long as asked', () => {
    const { music, ctx } = quiet();
    music.unlock();
    music.play('buzz', { duration: 0.42 });
    const [motor, wobble] = ctx.oscillators;
    expect([motor.type, wobble.type]).toEqual(['square', 'sine']);
    expect(motor.stop).toHaveBeenCalledWith(expect.closeTo(0.44, 5));
  });
  it('the bark is one short falling "woof"', () => {
    const { music, ctx } = quiet();
    music.unlock();
    music.play('bark');
    expect(ctx.oscillators).toHaveLength(1);
    expect(ctx.oscillators[0].type).toBe('sawtooth');
    expect(ctx.oscillators[0].stop).toHaveBeenCalledWith(expect.closeTo(0.26, 5));
  });
  it('allocation ticks rise with the fill and are throttled while dragging', () => {
    const { music, ctx } = quiet();
    music.unlock();
    music.play('allocate', { fill: 0 });
    music.play('allocate', { fill: 0.1 }); // same instant: merged
    ctx.currentTime = 0.1;
    music.play('allocate', { fill: 1 });
    expect(ctx.oscillators).toHaveLength(2);
    const pitch = (o) => o.frequency.setValueAtTime.mock.calls[0][0];
    expect(pitch(ctx.oscillators[1])).toBeGreaterThan(pitch(ctx.oscillators[0]));
  });
  it('respects the sound-effects switch and ignores unknown names', () => {
    const { music, ctx } = setup({ [SETTINGS_KEY]: JSON.stringify({ ...DEFAULT_SETTINGS, musicOn: false, sfxOn: false }) });
    music.unlock();
    music.play('good');
    music.play('buzz');
    expect(ctx.oscillators).toHaveLength(0);
    music.setSfxOn(true);
    expect(() => music.play('kazoo')).not.toThrow();
    expect(ctx.oscillators).toHaveLength(0);
  });
});

describe("Ate Bea's good-job jingle", () => {
  it('is music: plays on the music switch even with sound effects off, and dips the background loop', () => {
    const { music, ctx } = setup({ [SETTINGS_KEY]: JSON.stringify({ ...DEFAULT_SETTINGS, sfxOn: false }) });
    music.unlock(); // the loop starts
    const loopNotes = ctx.oscillators.length;
    music.play('goodJob');
    expect(ctx.oscillators.length - loopNotes).toBe(7 + 3 + 4 + 3); // melody, two chords, bass
  });
  it('stays silent with the music off', () => {
    const { music, ctx } = setup({ [SETTINGS_KEY]: JSON.stringify({ ...DEFAULT_SETTINGS, musicOn: false }) });
    music.unlock();
    music.jingle('goodJob');
    music.play('goodJob');
    expect(ctx.oscillators).toHaveLength(0);
  });
  it('works when play is passed around on its own (as screens receive it)', () => {
    const { music, ctx } = setup();
    music.unlock();
    const { play } = music;
    const before = ctx.oscillators.length;
    expect(() => play('goodJob')).not.toThrow();
    expect(ctx.oscillators.length).toBeGreaterThan(before);
  });
});

describe('recorded samples (real bark, applause)', () => {
  const flush = () => new Promise((r) => setTimeout(r, 0));
  function sampleSetup({ fail = false } = {}) {
    const storage = memoryStorage({ [SETTINGS_KEY]: JSON.stringify({ ...DEFAULT_SETTINGS, musicOn: false }) });
    const ctx = fakeAudio();
    ctx.sources = [];
    ctx.decodeAudioData = vi.fn(async (data) => ({ duration: 0.3, from: data.byteLength }));
    ctx.createBufferSource = () => {
      const src = { buffer: null, connect: (n) => n, start: vi.fn(), stop: vi.fn() };
      ctx.sources.push(src);
      return src;
    };
    const fetchSample = vi.fn(async (url) => { if (fail) throw new Error(`404 ${url}`); return new ArrayBuffer(8); });
    const music = createAudio({ storage, createContext: () => ctx, setTimer: () => 0, clearTimer: () => {}, samples: { bark: '/audio/dog-bark.wav', cheer: '/audio/applause.ogg' }, fetchSample });
    return { music, ctx, fetchSample };
  }

  it('loads every sample once, only after audio is unlocked', async () => {
    const { music, fetchSample } = sampleSetup();
    expect(fetchSample).not.toHaveBeenCalled();
    music.unlock();
    music.unlock();
    await flush();
    expect(fetchSample.mock.calls.map(([u]) => u)).toEqual(['/audio/dog-bark.wav', '/audio/applause.ogg']);
  });
  it('plays the real bark and applause once loaded', async () => {
    const { music, ctx } = sampleSetup();
    music.unlock();
    await flush(); await flush();
    music.play('bark');
    music.play('cheer');
    expect(ctx.sources).toHaveLength(2);
    expect(ctx.sources.every((src) => src.buffer && src.start.mock.calls.length === 1)).toBe(true);
    expect(ctx.oscillators).toHaveLength(0); // no synthesized fallback
  });
  it('falls back to the synthesized bark and fanfare if a file cannot load', async () => {
    const { music, ctx } = sampleSetup({ fail: true });
    music.unlock();
    await flush(); await flush();
    music.play('bark');
    music.play('cheer');
    expect(ctx.sources).toHaveLength(0);
    expect(ctx.oscillators.length).toBeGreaterThan(1);
  });
  it('respects the sound-effects switch', async () => {
    const { music, ctx } = sampleSetup();
    music.unlock();
    await flush(); await flush();
    music.setSfxOn(false);
    music.play('bark');
    music.play('cheer');
    expect(ctx.sources).toHaveLength(0);
  });
});
