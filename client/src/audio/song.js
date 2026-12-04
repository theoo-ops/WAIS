/*
 * "Brightville Morning": an original 16-bar loop for WAIS (C major, about 40 seconds).
 * Pure data. Notes are MIDI numbers (60 = middle C); null is a rest. One entry per eighth note.
 */

export const TEMPO_BPM = 96;
export const STEPS_PER_BAR = 8; // eighth notes in 4/4

const _ = null;

/** The tune, one row per bar. */
export const MELODY = [
  [76, _, 79, _, 81, 79, 76, _], // C
  [72, _, 76, _, 74, 72, 69, _], // Am
  [69, 72, 77, _, 76, _, 72, _], // F
  [74, _, 71, _, 67, _, _, _], // G
  [76, _, 79, _, 84, _, 83, 81], // C
  [79, _, 76, _, 72, _, 76, _], // Am
  [77, _, 81, _, 77, 76, 74, _], // Dm
  [79, _, _, _, 71, _, 74, _], // G
  [72, _, 69, _, 72, _, 77, _], // F
  [74, _, 71, _, 74, _, 79, _], // G
  [76, 79, 83, _, 79, _, 76, _], // Em
  [81, _, 76, _, 72, _, 69, _], // Am
  [77, _, 76, _, 74, _, 72, _], // F
  [71, _, 74, _, 79, _, 77, _], // G
  [76, _, _, _, 79, _, 76, _], // C
  [72, _, _, _, _, _, _, _], // C
];

const CHORD = {
  C: { root: 48, triad: [60, 64, 67] },
  Am: { root: 45, triad: [57, 60, 64] },
  F: { root: 41, triad: [57, 60, 65] },
  G: { root: 43, triad: [55, 59, 62] },
  Dm: { root: 50, triad: [57, 62, 65] },
  Em: { root: 40, triad: [55, 59, 64] },
};

/** One chord per bar, matching the melody rows. */
export const CHORDS = ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'].map((name) => ({ name, ...CHORD[name] }));

export const BARS = MELODY.length;
export const TOTAL_STEPS = BARS * STEPS_PER_BAR;

/** How many eighths a melody note lasts: until the next note, at most a half note. */
export function noteLength(step) {
  const flat = MELODY.flat();
  let n = 1;
  while (n < 4 && flat[(step + n) % flat.length] === null) n += 1;
  return n;
}

export const midiToHz = (m) => 440 * 2 ** ((m - 69) / 12);
