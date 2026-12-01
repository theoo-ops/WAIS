/**
 * The game's one official sun. Every scene that shows a sun uses this component; scenes may only change its
 * position (x, y) and size (r = radius of the yellow disc), never the design itself.
 *
 * Design (drawn at r = 32, then scaled): a soft pale-yellow halo (r 44) that gently pulses, ten evenly spaced
 * rounded rays (from 50 to 60, stroke 6) and a solid golden disc. Render it inside an <svg>.
 */
export const SUN_COLORS = { halo: '#FFE08A', body: '#FFC94A' };

export function Sun({ x = 0, y = 0, r = 32, still = false }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 32})`} aria-hidden>
      <circle r="44" fill={SUN_COLORS.halo} className={still ? undefined : 'origin-center [transform-box:fill-box] motion-safe:animate-halo'} />
      <g stroke={SUN_COLORS.body} strokeWidth="6" strokeLinecap="round">
        {Array.from({ length: 10 }, (_, i) => <line key={i} x1="0" y1="-50" x2="0" y2="-60" transform={`rotate(${i * 36})`} />)}
      </g>
      <circle r="32" fill={SUN_COLORS.body} />
    </g>
  );
}
