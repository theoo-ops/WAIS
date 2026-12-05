import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useSound } from '../audio/SoundContext.jsx';

/* The background aspin, drawn from the dog reference: a compact, sturdy body (about 1.3x as long as the shoulder
   height), a big rounded head with a short cream muzzle and a cream blaze down the bridge of the nose, very large
   upright pink-lined ears (~65% of the head height), round dark eyes, a small brown nose, a small closed smile, a red
   collar with a blue stripe, short sturdy legs (~38% of the height) in cream socks, and a short tail with a small
   upward curl. Golden tan with darker tan patches; one dark brown outline weight (2.5) everywhere.

   Side profile facing right, local units: paws on y = 0, about 90 tall (ear tip to paw).
   Run: six hand-posed leg frames (contact, front touch-down, gather, hind landing, stretch, transition) swapped
   on a 0.5 s cycle (class rd-pose-N), with the body squashing and stretching and bouncing in time, and the head,
   ears, collar and tail following with a small lag. Each leg is one tapered path (no joints or rods). */

const INK = '#3B2218';
const COAT = '#F5C27C';
const SHADE = '#E8A95B';
const CREAM = '#FFF6EA';
const FAR_SOCK = '#EBDCC6';
const EAR = '#F2A0A0';
const O = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round', strokeLinecap: 'round' };

/* Leg attachment points (shoulder / hip) and widths: thick at the top, tapering to the ankle. */
const ROOT = { nf: [23, -38], ff: [18, -37], nh: [-24, -41], fh: [-29, -40] };
const WIDTH = { f: [10, 7, 5.2], h: [12.5, 7.6, 5.4] };

/* Knee/elbow and ankle for each leg, per pose. */
const POSES = [
  // 1 contact: front paws reaching forward, hind paws pushing back
  { nf: [[32, -25], [39, -11]], ff: [[27, -24], [33, -10]], nh: [[-29, -26], [-37, -9]], fh: [[-34, -25], [-42, -9]] },
  // 2 front paws touch down, body low and compressed
  { nf: [[27, -23], [30, -6]], ff: [[23, -23], [28, -7]], nh: [[-33, -31], [-45, -24]], fh: [[-38, -30], [-49, -22]] },
  // 3 gather: all four legs tucked under the body
  { nf: [[19, -24], [12, -11]], ff: [[15, -24], [8, -11]], nh: [[-14, -30], [-7, -16]], fh: [[-19, -29], [-12, -15]] },
  // 4 hind paws land, front paws lift
  { nf: [[31, -27], [32, -14]], ff: [[26, -26], [26, -13]], nh: [[-21, -26], [-22, -7]], fh: [[-26, -26], [-27, -8]] },
  // 5 stretch: all four legs extended, airborne
  { nf: [[37, -31], [51, -26]], ff: [[32, -30], [46, -24]], nh: [[-38, -35], [-54, -31]], fh: [[-43, -34], [-58, -29]] },
  // 6 transition back to contact
  { nf: [[35, -28], [45, -17]], ff: [[30, -27], [39, -15]], nh: [[-34, -31], [-47, -22]], fh: [[-38, -30], [-50, -20]] },
];
/* Reduced motion: standing still, legs straight under the body. */
const STAND = { nf: [[24, -22], [24, -6]], ff: [[19, -21], [19, -6]], nh: [[-22, -25], [-25, -7]], fh: [[-27, -24], [-30, -6]] };

const f1 = (n) => Math.round(n * 10) / 10;
const pt = (p) => `${f1(p[0])} ${f1(p[1])}`;
const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function unit(a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }

/** One continuous tapered leg through root → knee → ankle, ending in a rounded paw that points "forward" relative
    to the lower leg. Returns the closed fill, the open outline (no cap where it enters the body), toe lines and the
    sock line region. */
function legPaths(P, W) {
  const dirs = [unit(P[0], P[1]), unit(P[0], P[2]), unit(P[1], P[2])];
  const side = (k) => P.map((p, i) => add(p, [-dirs[i][1], dirs[i][0]], (k * W[i]) / 2));
  const L = side(1); // back edge
  const R = side(-1); // front edge
  const d = dirs[2];
  const f = [d[1], -d[0]]; // toward the toes
  const A = P[2], w = W[2];
  const heel = add(L[2], d, w * 0.8);
  const sole = add(add(A, d, w * 1.0), f, w * 0.7);
  const toe = add(add(A, d, w * 0.5), f, w * 1.45);
  const top = add(R[2], f, w * 0.3);
  const body = `M${pt(L[0])} Q${pt(L[1])} ${pt(L[2])} L${pt(heel)} Q${pt(add(add(A, d, w * 1.05), f, -w * 0.15))} ${pt(sole)} Q${pt(add(add(A, d, w * 1.0), f, w * 1.4))} ${pt(toe)} Q${pt(add(add(A, d, w * 0.05), f, w * 1.35))} ${pt(top)} L${pt(R[2])} Q${pt(R[1])} ${pt(R[0])}`;
  const toes = [0.65, 1.05].map((k) => { const b = add(add(A, d, w * 1.0), f, w * k); return `M${pt(b)} L${pt(add(b, d, -w * 0.5))}`; }).join(' ');
  // tan above the sock line (35% down the lower leg), clipped to the leg
  const m = lerp(P[1], P[2], 0.35);
  const n = [-d[1], d[0]];
  const a = add(m, n, 14), b = add(m, n, -14);
  const tan = `M${pt(a)} Q${pt(add(m, d, 3))} ${pt(b)} L${pt(add(add(b, d, -60), n, -10))} L${pt(add(add(a, d, -60), n, 10))} Z`;
  return { fill: `${body} Z`, outline: body, toes, tan };
}

const LEG_SY = 0.92; // legs ~38% of the height: joints are pulled up toward the ground line
const sy = (p) => [p[0], p[1] * LEG_SY];

function Leg({ id, root, joints, kind, far }) {
  const { fill, outline, toes, tan } = legPaths([root, ...joints].map(sy), WIDTH[kind]);
  const coat = far ? SHADE : kind === 'h' ? SHADE : COAT;
  return (
    <g>
      <clipPath id={id}><path d={fill} /></clipPath>
      <path d={fill} fill={far ? FAR_SOCK : CREAM} />
      <path d={tan} fill={coat} clipPath={`url(#${id})`} />
      <path d={outline} fill="none" {...O} />
      <path d={toes} fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

function LegSet({ uid, pose, which, cls }) {
  const keys = which === 'far' ? ['fh', 'ff'] : ['nh', 'nf'];
  return (
    <g className={cls}>
      {keys.map((k) => <Leg key={k} id={`${uid}-${cls ? cls.split(" ").pop() : "stand"}-${k}`} root={ROOT[k]} joints={pose[k]} kind={k[1]} far={which === 'far'} />)}
    </g>
  );
}

/** One reusable dog. direction 'right' (default) or 'left' mirrors the whole dog so it faces its travel.
    still: the standing pose with nothing animated (used for reduced motion). Decorative. */
export function RunningDog({ direction = 'right', still = false }) {
  const uid = useId().replace(/:/g, '');
  const run = !still;
  const c = (name) => (run ? name : undefined);
  const legs = (which) => (run
    ? POSES.map((p, i) => <LegSet key={i} uid={uid} pose={p} which={which} cls={`rd-pose rd-pose-${i}`} />)
    : <LegSet uid={uid} pose={STAND} which={which} />);
  return (
    <g className={run ? 'rd-run' : undefined} aria-hidden="true">
      <g transform={direction === 'left' ? 'scale(-1 1)' : undefined}>
        {/* ground shadow: smaller in the air, larger on contact */}
        <g transform="translate(2 1)">
          <ellipse className={c('rd-shadow')} cx="0" cy="0" rx="36" ry="3.8" fill="#3E5A2E" opacity=".18" />
        </g>
        {/* small dust puffs on each landing */}
        {run && [['rd-dust-f', 30], ['rd-dust-h', -24]].map(([k, x]) => (
          <g key={k} transform={`translate(${x} -1.5)`}>
            <g className={`rd-dust ${k}`} fill="#FFF3DC">
              <circle cx="0" cy="0" r="2.6" /><circle cx="-4.2" cy="-1.4" r="1.9" /><circle cx="-1.8" cy="-3.8" r="1.6" />
            </g>
          </g>
        ))}

        <g className={c('rd-bob')}>
          {/* far ear follows the head */}
          <g className={c('rd-head')}>
            <g transform="translate(31 -67)">
              <g className={c('rd-ear rd-ear-far')}>
                <path d="M-4.5 2 L-3 -19 L4.5 -3 Z" fill={SHADE} {...O} />
              </g>
            </g>
          </g>

          {legs('far')}

          {/* short tail, small upward curl with a cream tip */}
          <g transform="translate(-33 -47)">
            <g className={c('rd-tail')}>
              <path d="M0 0 C-5 -2 -8 -8 -5 -12 C-3.5 -13.5 -1 -12.5 -2 -10" fill="none" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
              <path d="M0 0 C-5 -2 -8 -8 -5 -12" fill="none" stroke={COAT} strokeWidth="4.5" strokeLinecap="round" />
              <path d="M-5 -12 C-3.5 -13.5 -1 -12.5 -2 -10" fill="none" stroke={CREAM} strokeWidth="4.5" strokeLinecap="round" />
            </g>
          </g>

          {/* compact body, squashing at the gather and stretching in the air */}
          <g transform="translate(0 -40)">
            <g className={c('rd-squash')}>
              <g transform="translate(0 43)">
                <path d="M18 -54 C2 -56 -20 -56 -28 -52 C-36 -48 -37 -36 -30 -32 C-24 -29.5 -16 -32 -10 -34 C-3 -36 6 -34 12 -31 C20 -27.5 31 -30 33 -38 C35 -45 31 -51 25 -54 Z" fill={COAT} {...O} />
                <path d="M16 -52.7 C2 -54.7 -18 -54.7 -26.5 -51 C-16 -49 0 -49.3 16 -49.5 Z" fill={SHADE} />
                <ellipse cx="-25" cy="-42.5" rx="8.5" ry="8" fill={SHADE} />
                <path d="M-9 -35.6 C-2 -37.6 6 -35.6 11 -32.6" fill="none" stroke={CREAM} strokeWidth="2.6" strokeLinecap="round" />
                {/* neck into the head, no inner outline */}
                <path d="M15 -53 C21 -60 28 -63 34 -59 L38 -50 C35 -44 32 -40 29.5 -36 L21 -40 Z" fill={COAT} />
                <path d="M17.5 -54.6 C22.5 -59.6 27 -61.6 31 -60.2" fill="none" {...O} />
                <path d="M27 -50.5 C33 -46.5 34 -40 30.3 -33.6 C27.3 -31.2 22.8 -31.6 22.2 -34.5 C25 -39 26 -45 27 -50.5 Z" fill={CREAM} />
              </g>
            </g>
          </g>

          {/* collar */}
          <g transform="translate(31 -50)">
            <g className={c('rd-collar')}>
              <path d="M-6 -5 Q1.5 -1 4.5 6.5" fill="none" stroke={INK} strokeWidth="7.5" strokeLinecap="round" />
              <path d="M-6 -5 Q1.5 -1 4.5 6.5" fill="none" stroke="#C8454A" strokeWidth="5" strokeLinecap="round" />
              <path d="M-6 -5 Q1.5 -1 4.5 6.5" fill="none" stroke="#4A5FA8" strokeWidth="1.4" strokeLinecap="round" />
              {[[-3, -3.1], [1.2, -0.4], [3.6, 3.4]].map(([sx, sy]) => <circle key={sx} cx={sx} cy={sy} r=".9" fill="#D5DBE5" />)}
            </g>
          </g>

          {legs('near')}

          {/* big rounded head: cream blaze down the bridge, short cream muzzle, eye, nose, smile; near ear on top */}
          <g transform="translate(0 3)"><g className={c('rd-head')}>
            <path d="M26 -60 C25 -71 33 -78 41 -78 C49 -78 54 -72 55 -66 L60.5 -63 C64 -61.5 64 -56.5 60.5 -55.5 L55 -53 C48 -49.5 35 -49.5 29 -53.5 C26.8 -55.5 26 -57.8 26 -60 Z" fill={COAT} {...O} />
            <path d="M29 -63.5 C30 -71.5 36 -76.6 42 -77.2 C37 -74 32 -69 29 -63.5 Z" fill={SHADE} />
            <path d="M43 -77.6 C48 -76.4 52 -72 54.4 -67 L60 -63.4 L56.4 -61.8 L51 -65.4 C48.5 -70 45.5 -74 41 -76.7 Z" fill={CREAM} />
            <path d="M51 -64 L60.4 -62.7 C63.4 -61.4 63.3 -57 60.4 -56 L55 -53.7 C51 -52.7 47.6 -54.6 47.6 -58 C47.6 -60.8 49 -63 51 -64 Z" fill={CREAM} />
            <circle cx="44.2" cy="-64.6" r="2.9" fill="#2A1A16" />
            <circle cx="45.1" cy="-65.5" r=".95" fill="#fff" />
            <ellipse cx="61.6" cy="-60.6" rx="2.6" ry="2.2" fill="#7B4A3E" stroke={INK} strokeWidth="1.2" />
            <path d="M54 -55.5 Q56.6 -53.7 59.2 -55.6" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
            <g transform="translate(39 -73)">
              <g className={c('rd-ear')}>
                <path d="M-6 1 L-1.5 -20 L6.5 -1 Z" fill={COAT} />
                <path d="M-3.8 -0.2 L-1.2 -16 L4 -1.6 Z" fill={EAR} />
                <path d="M-0.5 -12 L0.8 -4" fill="none" stroke="#D98585" strokeWidth="1" strokeLinecap="round" />
                <path d="M-6 1 L-1.5 -20 L6.5 -1" fill="none" {...O} />
              </g>
            </g>
          </g></g>
        </g>
      </g>
    </g>
  );
}

function useReducedMotion() {
  const query = typeof window !== 'undefined' ? window.matchMedia?.('(prefers-reduced-motion: reduce)') : null;
  const [reduced, setReduced] = useState(Boolean(query?.matches));
  useEffect(() => {
    if (!query) return undefined;
    const on = () => setReduced(query.matches);
    query.addEventListener?.('change', on);
    return () => query.removeEventListener?.('change', on);
  }, [query]);
  return reduced;
}

const CROSS_MS = 8000; // constant speed, both directions
const BARK_AFTER_MS = 1100; // the dog enters off-screen; bark once it is in view
const rest = () => 6000 + Math.random() * 9000; // 6–15 s between runs

/**
 * The dog running along a background ground line (stage units). It enters off-screen, crosses in 8 s, leaves
 * off-screen, waits 6–15 s and runs back the other way, always facing its travel. Tapping it gives a small hop and a
 * "Woof!" bubble. Paused while the tab is hidden; under reduced motion it stands still at `standX`.
 */
export function BackgroundDog({ ground = 320, scale = 0.48, standX = 188 }) {
  const reduced = useReducedMotion();
  const [run, setRun] = useState({ dir: 'right', n: 0, on: false });
  const [hidden, setHidden] = useState(typeof document !== 'undefined' && document.hidden);
  const [hop, setHop] = useState(0);
  const [woof, setWoof] = useState(0);
  const timers = useRef([]);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const play = useSound();

  // one bark each time the dog runs into view (every crossing, both directions)
  useEffect(() => {
    if (!run.on || reduced || hidden) return undefined;
    const t = setTimeout(() => play('bark'), BARK_AFTER_MS);
    return () => clearTimeout(t);
  }, [run.n, run.on]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const vis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', vis);
    later(() => setRun({ dir: 'right', n: 1, on: true }), 700);
    return () => { document.removeEventListener('visibilitychange', vis); timers.current.forEach(clearTimeout); };
  }, []);

  const ended = useCallback((e) => {
    if (!e.animationName.startsWith('rd-cross')) return;
    setRun((r) => ({ ...r, on: false }));
    later(() => setRun((r) => ({ dir: r.dir === 'right' ? 'left' : 'right', n: r.n + 1, on: true })), rest());
  }, []);

  const bark = useCallback(() => {
    setHop((h) => h + 1);
    setWoof((w) => w + 1);
    play('bark'); // tapping it barks too, with the "Woof!" bubble
  }, [play]);

  if (reduced) {
    return <g transform={`translate(${standX} ${ground}) scale(${scale})`}><RunningDog still /></g>;
  }
  if (!run.on) return null;
  return (
    <g className={hidden ? 'rd-paused' : undefined} transform={`translate(0 ${ground})`}>
      <g key={run.n} className={`rd-cross-${run.dir}`} style={{ animationDuration: `${CROSS_MS}ms` }} onAnimationEnd={ended}>
        <g onClick={bark} style={{ cursor: 'pointer', pointerEvents: 'auto' }}>
          <g key={`hop-${hop}`} className={hop ? 'rd-hop' : undefined}>
            <g transform={`scale(${scale})`}><RunningDog direction={run.dir} /></g>
          </g>
          {woof > 0 && (
            <g key={`woof-${woof}`} className="rd-woof" transform="translate(4 -58)" aria-hidden="true">
              <rect x="-22" y="-15" width="44" height="18" rx="9" fill="#fff" stroke={INK} strokeWidth="1.3" />
              <path d="M-3 3 L1 9 L4 3 Z" fill="#fff" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
              <rect x="-4" y="1.5" width="8.5" height="2.5" fill="#fff" />
              <text x="0" y="-2" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="11" fill={INK}>Woof!</text>
            </g>
          )}
        </g>
      </g>
    </g>
  );
}
