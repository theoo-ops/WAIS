/* Finale story tokens, sampled from the final art (Image B) with PIL and matched to the game's existing values.
   Only the finale's call panel, report card and motion read from here; shared components keep their own tokens. */

export const STORY = {
  /** Roof coral (Image B samples #C9563F, the neighborhood's terra roof). Used for the red highlights. */
  coral: '#C8553D',
  /** Coral tint behind the REPORTED stamp. */
  coralTint: '#FBE7E1',
  /** Soft drop shadow of the dialogue box (cream bg-vn-box, sampled #FEF6DF), reused by the report card. */
  shadow: '0 6px 14px rgba(31,42,68,.15)',
  /** Strong ease-out for entrances; all finale motion stays under 300 ms. */
  ease: 'cubic-bezier(0.23, 1, 0.32, 1)',
};
