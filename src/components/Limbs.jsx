import { useId } from 'react';

/**
 * The game's one style for hands and shoes, shared by every character so they all read as complete figures.
 *
 * <Hand>: a cartoon hand with a palm, four separate rounded fingers (pinky → index) and a thumb, all with a
 * soft outline in a darker skin tone. It is drawn pointing down from the wrist at (x, y); `rotate` (degrees,
 * clockwise) turns it to follow the forearm, `size` is wrist-to-fingertip length in the caller's units and
 * `thumb` puts the thumb on the hand's +x (1) or −x (−1) side before rotating.
 *   pose: 'relaxed' (fingers together, slightly curved) · 'spread' (waving, fingers fanned) ·
 *         'point' (index out, other fingers curled) · 'fist' (gripping a handle or edge, thumb across the front)
 *   part: 'all' · 'back' (everything except the thumb, to sit behind a held object) · 'thumb' (thumb only, in front)
 *
 * <Shoe>: a proper shoe seen in three-quarter view with a rounded toe, heel, outline and a separate sole.
 * (x, y) is the bottom centre of the leg (the leg tucks into the shoe's opening), `w` is the leg's width
 * (the shoe scales from it), `dir` points the toe to the right (1) or left (−1).
 *   kind: 'sneaker' (laces, toe cap, light sole) · 'dress' (polished, slim sole) · 'flat' (strap with a button)
 */

const FINGER_X = [-6.9, -2.3, 2.3, 6.9]; // pinky, ring, middle, index (thumb side is +x)
const FINGER_W = 4.7;
const FINGER_BASE = 15;
const THUMB_BASE = [7.6, 5.5];
const O = 2.1; // outline width added around each shape
const THUMB_W = 5.4;

/** [angle°, length] per finger, then the thumb. Angle 0 points straight down; positive tips toward +x. */
const HAND_POSES = {
  relaxed: { f: [[-4, 9], [-1.5, 12], [1, 13], [3.5, 11.5]], t: [16, 9.5], curled: false },
  spread: { f: [[-30, 10], [-10, 12.5], [9, 13], [27, 11.5]], t: [74, 10.5], curled: false },
  point: { f: [[0, 3.6], [0, 3.8], [0, 3.8], [3, 14]], t: [-64, 9], curled: true },
  fist: { f: [[0, 3.6], [0, 3.8], [0, 3.8], [0, 3.6]], t: [-64, 9.5], curled: true },
};

const tipOf = ([bx, by], [deg, len]) => {
  const a = (deg * Math.PI) / 180;
  return [bx + Math.sin(a) * len, by + Math.cos(a) * len];
};

export function Hand({ x, y, size = 30, rotate = 0, thumb = 1, pose = 'relaxed', skin, line, part = 'all' }) {
  const P = HAND_POSES[pose] || HAND_POSES.relaxed;
  const s = size / 30;
  const fingers = P.f.map((f, i) => {
    const base = [FINGER_X[i], FINGER_BASE];
    return { base, tip: tipOf(base, f) };
  });
  const thumbTip = tipOf(THUMB_BASE, P.t);
  const seg = ({ base, tip }, w, color, key) => (
    <line key={key} x1={base[0]} y1={base[1]} x2={tip[0]} y2={tip[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
  );
  const thumbSeg = { base: THUMB_BASE, tip: thumbTip };
  // short creases between neighbouring fingers that touch
  const creases = [0, 1, 2].filter((i) => P.curled || Math.abs(P.f[i][0] - P.f[i + 1][0]) < 12).map((i) => {
    const mx = (FINGER_X[i] + FINGER_X[i + 1]) / 2;
    const deg = (P.f[i][0] + P.f[i + 1][0]) / 2;
    const reach = P.curled ? 3.4 : Math.min(P.f[i][1], P.f[i + 1][1]) * 0.8;
    const [ex, ey] = tipOf([mx, FINGER_BASE + 1.2], [deg, reach]);
    return <line key={i} x1={mx} y1={P.curled ? 11.5 : FINGER_BASE + 1.2} x2={ex} y2={ey} stroke={line} strokeWidth="1.1" strokeLinecap="round" />;
  });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s * thumb} ${s})`}>
      {part !== 'thumb' && (
        <>
          {/* outline pass, then fills, so fingers and palm share one clean silhouette */}
          <rect x="-9.3" y="-1" width="18.6" height="19" rx="6.5" fill={line} stroke={line} strokeWidth={O} />
          {fingers.map((f, i) => seg(f, FINGER_W + O, line, `o${i}`))}
          <rect x="-9.3" y="-1" width="18.6" height="19" rx="6.5" fill={skin} />
          {fingers.map((f, i) => seg(f, FINGER_W, skin, `f${i}`))}
          {/* wrist joins the arm without a seam */}
          <rect x="-8.6" y="-3.5" width="17.2" height="5" fill={skin} />
          {creases}
          {P.curled && <path d="M-8 8.5 Q0 10.5 8 8.5" fill="none" stroke={line} strokeWidth="1" strokeLinecap="round" opacity=".7" />}
        </>
      )}
      {part !== 'back' && (
        <>
          {seg(thumbSeg, THUMB_W + O, line, 'to')}
          {seg(thumbSeg, THUMB_W, skin, 'tf')}
        </>
      )}
    </g>
  );
}

const SHOE_TRIM = {
  sneaker: { sole: '#FFFFFF', soleLine: '#C9CEDA' },
  dress: { sole: '#2A2A30', soleLine: '#000000' },
  flat: { sole: null, soleLine: null },
};

export function Shoe({ x, y, w, dir = 1, color = '#1E1E24', kind = 'dress', line = '#0E0E12', accent = '#FFFFFF' }) {
  const s = w / 54;
  const trim = SHOE_TRIM[kind] || SHOE_TRIM.dress;
  const sole = trim.sole || line;
  const soleLine = trim.soleLine || line;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      {/* upper: ankle opening at the top, rounded toe box toward +x, rounded heel */}
      <path d="M-26 -4 Q0 -8 27 -4 Q52 4 58 22 Q61 31 60 35 H-28 V18 Q-30 2 -26 -4 Z" fill={color} stroke={line} strokeWidth="3" strokeLinejoin="round" />
      {/* sole */}
      <path d="M-29 30 H61 Q63 41 48 41 H-11 Q-29 41 -29 30 Z" fill={sole} stroke={soleLine} strokeWidth="2.6" strokeLinejoin="round" />
      {kind === 'sneaker' && (
        <>
          <path d="M28 30 Q32 15 52 16" fill="none" stroke={line} strokeWidth="2.6" strokeLinecap="round" opacity=".55" />
          <path d="M2 5 L15 1.5 M6 12 L20 8.5" stroke={accent} strokeWidth="3.4" strokeLinecap="round" />
        </>
      )}
      {kind === 'dress' && <ellipse cx="42" cy="15" rx="8" ry="3.6" fill="#fff" opacity=".22" transform="rotate(24 42 15)" />}
      {kind === 'flat' && (
        <>
          <path d="M-20 5 Q6 15 32 7" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="32" cy="7" r="3.6" fill={accent} stroke={line} strokeWidth="1.6" />
          <ellipse cx="44" cy="17" rx="6" ry="3" fill="#fff" opacity=".2" transform="rotate(24 44 17)" />
        </>
      )}
    </g>
  );
}

/**
 * One finger (or thumb) segment with the shared outline, from `from` to `to` (rounded ends). Used to show
 * fingertips curling round the edge of a held object and a thumb resting on its front.
 */
export function Finger({ from, to, w, skin, line, bend = 0 }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  // optional gentle curve: control point pushed sideways by `bend`
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  const d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
  const o = w * 0.42;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={line} strokeWidth={w + o} />
      <path d={d} stroke={skin} strokeWidth={w} />
    </g>
  );
}

/**
 * Fingertips wrapping round an object's edge: `n` short fingers starting just behind the edge at `start`, stepping by
 * `step` between fingers, each reaching `reach` ([dx, dy]) onto the object's front. A thin crease marks each nail side.
 */
export function Fingertips({ start, step, reach, n = 3, w, skin, line }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = start[0] + step[0] * i;
        const y = start[1] + step[1] * i;
        // the middle finger reaches a touch further, like a real grip
        const k = i === 1 && n > 2 ? 1.12 : 1 - Math.abs(i - (n - 1) / 2) * 0.06;
        return <Finger key={i} from={[x, y]} to={[x + reach[0] * k, y + reach[1] * k]} w={w} skin={skin} line={line} />;
      })}
    </g>
  );
}

/**
 * A fist seen from the front, wrapped round a stick or handle that runs through it (draw the stick first, then this).
 * (x, y) is the centre of the grip on the stick; the stick runs along the local vertical, `rotate` (degrees, clockwise)
 * follows its tilt. Four curled fingers lie across the front (index on top, pinky at the bottom) and the thumb wraps
 * over the index from the wrist side (`thumb` = −1 left, 1 right). `size` is the fist's height.
 */
export function Grip({ x, y, size = 24, rotate = 0, thumb = -1, skin, line }) {
  const s = size / 24;
  const rolls = [[-7.6, 9.6], [-2.6, 10], [2.4, 9.6], [7.2, 8.4]]; // [centre y, half length] index → pinky
  const roll = ([cy, hl], k, color, extra) => (
    <line key={k} x1={-hl + 1.4} y1={cy} x2={hl - 1.4} y2={cy} stroke={color} strokeWidth={5.4 + extra} strokeLinecap="round" />
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s * -thumb} ${s})`}>
      {/* back of the hand behind the curled fingers, wrist joining on the thumb side (+x here) */}
      <rect x="-9" y="-11.5" width="21" height="22" rx="7" fill={skin} stroke={line} strokeWidth="2" />
      {/* curled fingers, drawn pinky first so each upper finger sits just over the one below */}
      {[...rolls].reverse().map((r, i) => <g key={i}>{roll(r, 'o', line, 2.1)}{roll(r, 'f', skin, 0)}</g>)}
      {/* thumb curling over the index finger toward the fingertips */}
      <path d="M10 -3 Q8 -11 -1 -10.6" fill="none" stroke={line} strokeWidth="7.4" strokeLinecap="round" />
      <path d="M10 -3 Q8 -11 -1 -10.6" fill="none" stroke={skin} strokeWidth="5.3" strokeLinecap="round" />
    </g>
  );
}

/**
 * A smartphone held in one hand, seen from the front with its screen toward the viewer (as if we were looking at our own
 * phone). Drawn in a 26 x 40 phone space centred on (x, y), then scaled by `scale` and turned by `rotate`. At the default
 * scale the hand matches <Hand size={13}>, so both of a character's hands share one size.
 *   layer 'back': the wrist, the palm cupping the lower back of the phone and the fingers reaching across its back.
 *   layer 'front': the phone, each fingertip hooking over the left edge onto the bezel, and the thumb resting on the screen.
 *   Draw the sleeve between the two layers so the wrist comes out from under the cuff.
 *   wrist: where the forearm enters (local units) · fingers: y of each finger round the left edge (top to bottom)
 *   pinky: curl the pinky under the bottom edge to carry the phone
 *   thumb: 'side' (default: a simple grip, the thumb lies along the right edge) or [x, y] where the thumb pad rests on the screen
 */
export function PhoneInHand({ x, y, scale = 0.4, rotate = 0, layer = 'all', skin, line, body = '#1F2A44', screen = '#5CBFAE',
  wrist = [17, 23], fingers = [-7, -1, 5, 11], pinky = false, thumb = 'side' }) {
  const clip = `ph-${useId().replace(/:/g, '')}`;
  const W = 4.8; // finger width (same as <Hand> fingers)
  const O = 2.2; // outline (same weight as <Hand>)
  const base = (fy) => `M-4 ${fy + 3} Q-12 ${fy + 2.6} -15.8 ${fy + 1}`;
  const tip = (fy) => `M-15.8 ${fy + 1} Q-16.4 ${fy - 1.3} -12.4 ${fy - 1.1}`;
  const stroke = (d, w, c, key) => <path key={key} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />;
  const thumbPath = thumb === 'side'
    ? 'M12.6 17 Q14.6 10 13.4 3'
    : `M13.2 15.5 Q13 ${thumb[1] + 5} ${thumb[0] + 1.5} ${thumb[1]}`;
  const wristPath = `M9 11 L${wrist[0]} ${wrist[1]}`;
  const palm = (props) => <ellipse cx="6" cy="10" rx="10.5" ry="10.5" {...props} />;
  const back = (
    <>
      {/* wrist and palm share one outline, then one fill, so the hand flows out of the arm without a seam */}
      {stroke(wristPath, 15.5 + O, line, 'wo')}
      {palm({ fill: line, stroke: line, strokeWidth: O })}
      {stroke(wristPath, 15.5, skin, 'wf')}
      {palm({ fill: skin })}
      {/* fingers reaching across the back toward the left edge */}
      {fingers.map((fy, i) => <g key={i}>{stroke(base(fy), W + O, line, 'o')}{stroke(base(fy), W, skin, 'f')}</g>)}
      {pinky && (
        <g>{stroke('M-1 22 Q-9 25.5 -11.6 20.6', W * 0.9 + O, line, 'po')}{stroke('M-1 22 Q-9 25.5 -11.6 20.6', W * 0.9, skin, 'pf')}</g>
      )}
    </>
  );
  const front = (
    <>
      <defs><clipPath id={clip}><rect x="-40" y="-40" width="27" height="80" /></clipPath></defs>
      <rect x="-13" y="-20" width="26" height="40" rx="5" fill={body} />
      <rect x="-9" y="-15.5" width="18" height="30" rx="2.5" fill={screen} />
      <rect x="-3" y="-18.2" width="6" height="1.4" rx=".7" fill="#fff" opacity=".35" />
      {/* fingertips hooking over the left edge (outline first, then the finger re-filled so the join has no seam) */}
      {fingers.map((fy, i) => stroke(tip(fy), W + O, line, `to${i}`))}
      <g clipPath={`url(#${clip})`}>{fingers.map((fy, i) => stroke(base(fy), W, skin, `rf${i}`))}</g>
      {fingers.map((fy, i) => stroke(tip(fy), W, skin, `tf${i}`))}
      {/* thumb: resting along the right edge for a simple grip, or on the screen */}
      {stroke(thumbPath, 6 + O, line, 'tho')}
      {stroke(thumbPath, 6, skin, 'thf')}
    </>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      {layer !== 'front' && back}
      {layer !== 'back' && front}
    </g>
  );
}
