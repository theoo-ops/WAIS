import { ALL_BADGES } from './badges.js';
import { PLACE_ORDER } from './places.js';

/**
 * Finale stats. `saved` and `scams` are hardcoded (known quirk (c), kept on purpose);
 * accuracy is total stars over 18; badges are the known ones the player has, in chapter order.
 */
export function finalStats(game) {
  const stars = PLACE_ORDER.reduce((a, id) => a + (game.stars?.[id] || 0), 0);
  return {
    saved: 1500,
    scams: 4,
    accuracy: Math.round((stars / (PLACE_ORDER.length * 3)) * 100),
    badges: ALL_BADGES.filter((b) => game.badges?.includes(b)),
  };
}
