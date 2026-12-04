/* Chapter 3: Unknown Number. Rule data and scoring (UI copy lives in the client). */

/** The four red flags hidden in the email. */
export const FLAG_IDS = Object.freeze(['sender', 'deadline', 'grammar', 'link']);

/** Whether each of the six links (in play order) is safe. */
export const LINKS_SAFE = Object.freeze([true, false, false, true, false, true]);

/** Stars: 3 = all four flags and 5+ links right; 2 = 3+ flags and 4+ links; otherwise 1. */
export function rateCafe({ flags, links }) {
  const right = links.filter((l) => l.correct).length;
  const n = flags.length;
  const stars = n === 4 && right >= 5 ? 3 : n >= 3 && right >= 4 ? 2 : 1;
  return { stars, right };
}

export const xpForCafe = (stars) => stars * 20;

export const CAFE_BADGE = 'Phish Spotter';
export const VILLAIN = 'Mr. Phish';
