/**
 * The player's hands (boy and girl share one design), drawn in the Avatar's own units (viewBox 120 x 160, head radius
 * 22), so they always scale with the player. Soft, rounded, flat shapes: every finger is one closed bezier path, the
 * palm and wrist read as one silhouette, and each sleeve ends in a rolled cuff.
 *
 * <PhoneHand>: holds a small phone at the chest. The hand sits at the phone's right side; only three rounded fingers
 *   show, wrapping round that side onto the front in a gentle fan; the thumb and the rest of the grip stay hidden
 *   behind the phone. The wrist runs back to a
 *   rolled cuff at the end of the forearm sleeve.
 * <FreeHand>: a complete hand hanging relaxed from a short cuff at the bottom of the other sleeve: four soft,
 *   slightly separated fingers pointing down and the thumb toward the body.
 */

export const HAND_SKIN = '#FCD5B5';
export const HAND_LINE = '#F2B28F';
const CUFF = '#E07A2F';
const CUFF_RIM = '#F59B3D';
const PHONE_BODY = '#25365A';
const SPEAKER = '#B8BFCA';

const LW = 0.75; // skin outline, thinner than the props' dark outlines
const TILT = -6; // the phone leans a touch to the left, as in the reference

/**
 * One finger as a single closed path: a soft, slightly tapering tube with a round fingertip. Built pointing down (+y)
 * from (0, 0), turned by `deg` (0 = down, 90 = toward +x, -90 = toward -x) and moved to `at`. `bend` curves it
 * sideways; `round` also rounds the base, for a knuckle that shows.
 */
function fingerPath(L, w, wt, bend = 0, round = false) {
  const h = w / 2;
  const t = wt / 2;
  const c = 1.333;
  const tipY = L - t;
  const baseY = round ? h : 0;
  let d = `M${-h} ${baseY}`;
  d += ` Q${-h + bend} ${L * 0.5} ${-t} ${tipY}`;
  d += ` C${-t} ${tipY + t * c} ${t} ${tipY + t * c} ${t} ${tipY}`;
  d += ` Q${h + bend} ${L * 0.5} ${h} ${baseY}`;
  d += round ? ` C${h} ${baseY - h * c} ${-h} ${baseY - h * c} ${-h} ${baseY} Z` : ' Z';
  return d;
}

const Finger = ({ at, deg, L, w, wt = w * 0.9, bend = 0, round = false, ...rest }) => (
  <path d={fingerPath(L, w, wt, bend, round)} transform={`translate(${at[0]} ${at[1]}) rotate(${-deg})`} {...rest} />
);

/** Rolled cuff: a rounded band across the arm with a lighter lip on the hand side. Local +y points toward the hand. */
function Cuff({ w, h }) {
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={CUFF} />
      <rect x={-w / 2 + 0.5} y={h / 2 - h * 0.42} width={w - 1} height={h * 0.42} rx={h * 0.21} fill={CUFF_RIM} />
    </g>
  );
}

/* ---------- holding hand ---------- */

const PW = 9.5; // phone: 9.5 x 16, a real handset's proportions, small against the body as in the reference
const PH = 16;
const EDGE = PW / 2; // the right edge: the hand sits here and three fingers wrap round it onto the front
// Simplified three-finger cartoon hand, no thumb: [centre y, visible length] of each finger lying over the front,
// top to bottom; the rest of the grip stays hidden behind the phone.
const FINGERS = [[2.3, 4.3, -93], [4.55, 4.6, -89], [6.8, 4.0, -84]]; // + angle: a gentle fan, not a stiff stack
const FW = 2.35;
const PALM = { cx: 5.6, cy: 4.8, rx: 2.9, ry: 3.4 };

function toLocal([px, py], [cx, cy]) {
  const a = (-TILT * Math.PI) / 180;
  const dx = px - cx;
  const dy = py - cy;
  return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
}

/**
 * at: phone centre. screen: screen colour. cuff: { at, dir } the end of the forearm sleeve and the arm's direction
 * toward the hand (all in Avatar units).
 */
export function PhoneHand({ at, screen, cuff }) {
  const [ux, uy] = cuff.dir;
  const cuffAng = (Math.atan2(uy, ux) * 180) / Math.PI - 90;
  // the cuff covers the sleeve's rounded end, so the hand comes straight out of it
  const cuffAt = [cuff.at[0] + ux * 3, cuff.at[1] + uy * 3];
  const [wx, wy] = toLocal([cuffAt[0] + ux * 2, cuffAt[1] + uy * 2], at);
  const vx = PALM.cx - wx;
  const vy = PALM.cy - wy;
  const vl = Math.hypot(vx, vy) || 1;
  const nx = (-vy / vl) * 2.2; // wrist 4.4 wide
  const ny = (vx / vl) * 2.2;
  const wrist = `M${wx + nx} ${wy + ny} Q${(wx + PALM.cx) / 2 + nx * 1.05} ${(wy + PALM.cy) / 2 + ny * 1.05} ${PALM.cx + nx * 1.3} ${PALM.cy + ny * 1.3}`
    + ` L${PALM.cx - nx * 1.3} ${PALM.cy - ny * 1.3} Q${(wx + PALM.cx) / 2 - nx * 1.05} ${(wy + PALM.cy) / 2 - ny * 1.05} ${wx - nx} ${wy - ny} Z`;
  const { cx, cy, rx, ry } = PALM;
  const palm = `M${cx - rx} ${cy} C${cx - rx} ${cy - ry * 1.1} ${cx + rx} ${cy - ry * 1.1} ${cx + rx} ${cy}`
    + ` C${cx + rx} ${cy + ry * 1.1} ${cx - rx} ${cy + ry * 1.1} ${cx - rx} ${cy} Z`;
  const skin = { fill: HAND_SKIN, stroke: HAND_LINE, strokeWidth: LW, strokeLinejoin: 'round' };
  return (
    <g>
      <g transform={`translate(${cuffAt[0]} ${cuffAt[1]}) rotate(${cuffAng})`}><Cuff w={12.4} h={5.2} /></g>
      <g transform={`translate(${at[0]} ${at[1]}) rotate(${TILT})`}>
        {/* phone body, screen, speaker slot */}
        <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx="2.2" fill={PHONE_BODY} />
        <rect x={-PW / 2 + 1} y={-PH / 2 + 1.9} width={PW - 2} height={PH - 3} rx="1.2" fill={screen} />
        <rect x="-1.4" y={-PH / 2 + 0.6} width="2.8" height="0.7" rx="0.35" fill={SPEAKER} />
        {/* wrist and palm: one silhouette (outline pass, then fill pass), the palm just past the phone's right edge */}
        <path d={wrist} fill={HAND_LINE} stroke={HAND_LINE} strokeWidth={LW * 2} strokeLinejoin="round" />
        <path d={palm} fill={HAND_LINE} stroke={HAND_LINE} strokeWidth={LW * 2} />
        <path d={wrist} fill={HAND_SKIN} />
        <path d={palm} fill={HAND_SKIN} />
        {/* three fingers wrapping round the right side onto the front, grouped together (lowest first, top one in front) */}
        {[...FINGERS].reverse().map(([fy, L, deg]) => (
          <Finger key={fy} at={[EDGE + 1.7, fy]} deg={deg} L={L + FW / 2} w={FW} wt={FW * 0.92} bend={-0.18} round {...skin} />
        ))}
      </g>
    </g>
  );
}

/* ---------- free hand ---------- */

// A complete relaxed hand: four fingers, pinky → index ([base x, angle°, length]), and the thumb on the +x side
// (toward the body), all soft and pointing down.
const FREE = [[-2.6, -7, 3.2], [-0.88, -2.5, 3.9], [0.88, 2, 4.2], [2.55, 6, 3.8]];

/** at: bottom centre of the sleeve. The hand hangs straight down from the cuff, about the sleeve's width. */
export function FreeHand({ at }) {
  const shapes = (
    <>
      {FREE.map(([x, deg, L]) => <Finger key={x} at={[x, 6.2]} deg={deg} L={L} w={1.85} wt={1.7} bend={deg * 0.03 + 0.12} />)}
      {/* thumb resting along the side of the hand, toward the body */}
      <Finger at={[3.3, 2.4]} deg={15} L={4.8} w={2.4} wt={1.9} bend={-0.3} />
      {/* wrist widening into a rounded palm */}
      <path d="M-2.6 -1 C-2.6 1 -4.3 2.4 -4.2 4.8 C-4.1 7.6 4.1 7.6 4.2 4.8 C4.3 2.4 2.6 1 2.6 -1 Z" />
    </>
  );
  return (
    <g>
      <g transform={`translate(${at[0]} ${at[1] + 1})`}>
        <g fill={HAND_LINE} stroke={HAND_LINE} strokeWidth={LW * 2} strokeLinejoin="round">{shapes}</g>
        <g fill={HAND_SKIN}>{shapes}</g>
        {/* short creases where neighbouring fingers meet, and the thumb's base */}
        {FREE.slice(0, 3).map(([x], i) => {
          const mx = (x + FREE[i + 1][0]) / 2;
          return <path key={x} d={`M${mx} 6.6 l0 1.6`} stroke={HAND_LINE} strokeWidth={LW * 0.6} strokeLinecap="round" />;
        })}
        <path d="M2.4 4.1 q0.7 0.9 0.6 2" fill="none" stroke={HAND_LINE} strokeWidth={LW * 0.6} strokeLinecap="round" />
      </g>
      <g transform={`translate(${at[0]} ${at[1]})`}><Cuff w={12} h={4} /></g>
    </g>
  );
}
