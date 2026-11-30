import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTER_TITLE, KITCHEN_LINE } from '../../data/chapter1.js';
import { AteBea } from '../../components/Characters.jsx';
import { Banner, Dialogue, NextButton, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';

/* All coordinates are on the 960 x 540 stage (1% x = 9.6px, 1% y = 5.4px). */
const INK = '#1F2A44';
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Keyboard + click handlers for an SVG prop that behaves like a button. */
const propHandlers = (onActivate) => ({
  role: 'button',
  tabIndex: 0,
  className: 'k-prop',
  onClick: onActivate,
  onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onActivate(); } },
});

/* ---------- Back layer: room, curtains, window, fridge ---------- */

function Curtain({ x }) {
  return (
    <g className="k-curtain">
      <path d={`M${x} 72 h40 v118 q-20 12 -40 0 z`} fill="#F2A29A" />
      {[10, 20, 30].map((dx) => <line key={dx} x1={x + dx} y1="76" x2={x + dx} y2="188" stroke="#E48C85" strokeWidth="2" strokeLinecap="round" />)}
      {/* tieback at y≈27% */}
      <rect x={x - 2} y="141" width="44" height="9" rx="4.5" fill="#FDF5E0" stroke="#E6D9B8" strokeWidth="1" />
      <circle cx={x + 20} cy="145.5" r="4" fill="#E8A857" />
    </g>
  );
}

/* ---------- Dining set against the back wall, behind Ate Bea ---------- */

/** Chair facing the table. `back` = which side its backrest is on. Tapping it gives a tiny wiggle. */
function Chair({ x, back, label, wiggling, onTap }) {
  const w = 72; // x .. x+w
  const backX = back === 'left' ? x : x + w - 16;
  return (
    <g {...propHandlers(onTap)} aria-label={label}>
      <rect className="k-focus" x={x - 4} y="270" width={w + 8} height="142" rx="8" />
      <g className={`k-chair ${wiggling ? 'is-wiggling' : ''}`}>
        <ellipse cx={x + w / 2} cy="410" rx="40" ry="5" fill="#1F2A44" opacity=".08" />
        {/* backrest */}
        <path d={`M${backX} 338 V288 Q${backX} 274 ${backX + 8} 274 Q${backX + 16} 274 ${backX + 16} 288 V338 Z`} fill="#B9834F" stroke="#9A6A3C" strokeWidth="2" />
        {/* legs */}
        {[x + 3, x + 16, x + w - 22, x + w - 9].map((lx, i) => (
          <rect key={lx} x={lx} y="344" width="6" height={i === 1 || i === 2 ? 60 : 66} rx="2" fill="#9A6A3C" />
        ))}
        {/* seat + cushion: seat sits ~50px under the tabletop */}
        <rect x={x} y="338" width={w} height="10" rx="4" fill="#B9834F" stroke="#9A6A3C" strokeWidth="2" />
        <rect x={x + 3} y="330" width={w - 6} height="10" rx="5" fill="#F7B96A" stroke="#E0974A" strokeWidth="2" />
      </g>
    </g>
  );
}

function DiningSet({ onBowl, wiggle, onChair }) {
  return (
    <g>
      {/* chairs first, so they tuck under the table ends */}
      <Chair x={38} back="left" label="Left chair" wiggling={wiggle === 'left'} onTap={() => onChair('left')} />
      <Chair x={314} back="right" label="Right chair" wiggling={wiggle === 'right'} onTap={() => onChair('right')} />
      {/* table: x 8–36%, top y 52–55%, legs to the wall/floor line */}
      <ellipse cx="212" cy="406" rx="128" ry="5" fill="#1F2A44" opacity=".08" />
      <rect x="94" y="292" width="9" height="112" rx="2" fill="#9A6A3C" />
      <rect x="320" y="292" width="9" height="112" rx="2" fill="#9A6A3C" />
      <rect x="77" y="281" width="269" height="12" rx="6" fill="#B9834F" />
      <rect x="80" y="291" width="263" height="7" rx="2" fill="#9A6A3C" />
      {/* one vase with a single flower */}
      <g {...propHandlers(onBowl)} aria-label="Flower vase">
        <rect className="k-focus" x="114" y="226" width="40" height="58" rx="8" />
        <path d="M134 262 Q133 248 134 238" fill="none" stroke="#55906A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M134 254 Q141 248 145 251 Q140 257 134 254 Z" fill="#55906A" />
        {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="134" cy="231" rx="4" ry="6" fill="#EBB0B0" stroke={INK} strokeWidth="1.3" transform={`rotate(${r} 134 237)`} />)}
        <circle cx="134" cy="237" r="3.5" fill="#F7C95B" stroke={INK} strokeWidth="1.3" />
        <path d="M128 262 H140 Q141 266 145 270 Q148 281 134 281 Q120 281 123 270 Q127 266 128 262 Z" fill="#D2E8F5" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      </g>
    </g>
  );
}

function BackLayer({ onWindow, onFridge, wobble, onBowl, wiggle, onChair }) {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full">
      {/* wall, baseboard, floor with planks */}
      <rect width="960" height="410" fill="#E9D8B4" />
      <rect y="402" width="960" height="10" fill="#D6C397" />
      <rect y="410" width="960" height="130" fill="#E8DFC4" />
      {[437, 464, 491, 518].map((y) => <line key={y} x1="0" y1={y} x2="960" y2={y} stroke="#D8CBA6" strokeWidth="2" />)}

      {/* curtain rod with finials, curtains behind the window */}
      <rect x="298" y="66" width="220" height="5" rx="2.5" fill="#B9834F" />
      <circle cx="298" cy="68.5" r="6" fill="#9A6A3C" />
      <circle cx="518" cy="68.5" r="6" fill="#9A6A3C" />
      <Curtain x={307} />
      <Curtain x={478} />

      {/* window */}
      <g {...propHandlers(onWindow)} aria-label="Window">
        <rect className="k-focus" x="330" y="64" width="166" height="120" rx="6" />
        <rect x="336" y="70" width="154" height="108" fill="#B3D7EC" stroke="#fff" strokeWidth="9" />
        <g transform="translate(413 124)">
          <circle r="20" fill="#F7C95B" className="k-glow" />
          {Array.from({ length: 8 }, (_, i) => <line key={i} x1="0" y1="-17" x2="0" y2="-23" stroke="#F7C95B" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
          <circle r="12" fill="#F7C95B" />
        </g>
      </g>

      <DiningSet onBowl={onBowl} wiggle={wiggle} onChair={onChair} />

      {/* fridge: body with rounded top corners, cream interior, three empty shelves, open door */}
      <g {...propHandlers(onFridge)} aria-label="Empty fridge">
        <rect className="k-focus" x="504" y="76" width="337" height="346" rx="14" />
        <path d="M578 416 V95 Q578 81 592 81 H821 Q835 81 835 95 V416 Z" fill="#fff" stroke={INK} strokeWidth="2.5" />
        <rect x="594" y="97" width="225" height="303" rx="4" fill="#FDF5E0" />
        {[154, 236, 318].map((y) => <rect key={y} x="594" y={y} width="225" height="7" fill="#E6D9B8" />)}
        {/* dust motes drifting inside */}
        {[[630, 300, 0], [700, 210, 1.4], [780, 340, 2.6], [660, 140, 3.4], [760, 120, 0.8]].map(([cx, cy, d]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="#E6D9B8" className="k-mote" style={{ animationDelay: `${d}s` }} />
        ))}
        <g className={`k-door ${wobble ? 'is-wobbling' : ''}`}>
          <polygon points="578,81 512,101 512,408 578,416" fill="#D4DBE6" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="526" y="206" width="9" height="62" rx="4.5" fill={INK} />
        </g>
      </g>

      {/* thin sky strip on the right edge, navy strip along the bottom (as in the reference) */}
      <rect x="955" y="0" width="5" height="540" fill="#9FD4EE" />
      <rect x="0" y="535" width="960" height="5" fill={INK} />
    </svg>
  );
}

/* ---------- Fly ---------- */

const SPOTS = [
  { x: 691, y: 146 }, // top shelf
  { x: 556, y: 232 }, // door edge
  { x: 760, y: 228 }, // middle shelf
];
const FLIGHTS = [
  'M691 146 C 770 86, 812 206, 724 222 S 600 116, 556 232',
  'M556 232 C 516 306, 640 336, 704 284 S 826 176, 760 228',
  'M760 228 C 702 304, 616 206, 656 118 S 744 104, 691 146',
];
const REST_MS = 3000;
const FLY_MS = 4000;

function FlyArt() {
  return (
    <svg viewBox="0 0 24 20" className="h-[18px] w-[21px] overflow-visible" aria-hidden>
      <g stroke="#1B1B22" strokeWidth=".6" strokeLinecap="round">
        <g className="k-legs-front"><line x1="10" y1="10" x2="6" y2="8.5" /><line x1="14" y1="10" x2="18" y2="8.5" /></g>
        <line x1="9.5" y1="12.5" x2="5" y2="13.5" /><line x1="14.5" y1="12.5" x2="19" y2="13.5" />
        <line x1="10" y1="15" x2="6.5" y2="18" /><line x1="14" y1="15" x2="17.5" y2="18" />
      </g>
      <ellipse className="k-wing" cx="7.5" cy="7" rx="5" ry="3" transform="rotate(-28 7.5 7)" fill="#CFE6F7" fillOpacity=".75" stroke="#9CC3E0" strokeWidth=".5" />
      <ellipse className="k-wing" cx="16.5" cy="7" rx="5" ry="3" transform="rotate(28 16.5 7)" fill="#CFE6F7" fillOpacity=".75" stroke="#9CC3E0" strokeWidth=".5" />
      <ellipse cx="12" cy="12.5" rx="4" ry="5.2" fill="#1B1B22" />
      <circle cx="12" cy="6.2" r="2.8" fill="#1B1B22" />
      <circle cx="10.7" cy="5.8" r="1.2" fill="#8B3A2E" />
      <circle cx="13.3" cy="5.8" r="1.2" fill="#8B3A2E" />
    </svg>
  );
}

/**
 * Rests ~3s (wing twitch, leg rub), buzzes a looping path ~4s, lands on the next spot. Tap: zips off top-right,
 * returns after 3s. Reduced motion: stays on the top shelf.
 */
function Fly({ onBuzz }) {
  const [state, setState] = useState({ mode: 'rest', spot: 0, path: null, dur: 0 });
  const timer = useRef(null);
  const still = useRef(reduceMotion());

  const schedule = (fn, ms) => { clearTimeout(timer.current); timer.current = setTimeout(fn, ms); };

  useEffect(() => {
    if (still.current) return undefined;
    if (state.mode === 'rest') schedule(() => setState((s) => ({ mode: 'fly', spot: s.spot, path: FLIGHTS[s.spot], dur: FLY_MS })), REST_MS);
    if (state.mode === 'fly') schedule(() => setState((s) => ({ mode: 'rest', spot: (s.spot + 1) % SPOTS.length })), FLY_MS);
    if (state.mode === 'zip') schedule(() => setState({ mode: 'away' }), 500);
    if (state.mode === 'away') schedule(() => setState({ mode: 'return', path: 'M1000 -40 Q 830 40 691 146', dur: 1000 }), 3000);
    if (state.mode === 'return') schedule(() => setState({ mode: 'rest', spot: 0 }), 1000);
    return () => clearTimeout(timer.current);
  }, [state]);

  /** Where the fly is right now, in stage px (works mid-flight too; the stage itself is CSS-scaled). */
  function currentSpot(el) {
    const layer = el.parentElement.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const k = 960 / layer.width;
    return { x: Math.round((r.left + r.width / 2 - layer.left) * k), y: Math.round((r.top + r.height / 2 - layer.top) * k) };
  }

  function tap(e) {
    const here = currentSpot(e.currentTarget);
    onBuzz(here);
    if (still.current || state.mode === 'zip' || state.mode === 'return') return;
    setState({ mode: 'zip', path: `M${here.x} ${here.y} Q ${here.x + 140} ${here.y - 150} 1000 -40`, dur: 500 });
  }

  const moving = state.mode === 'fly' || state.mode === 'zip' || state.mode === 'return';
  const rest = SPOTS[state.spot ?? 0];
  const style = moving
    ? { offsetPath: `path('${state.path}')`, offsetRotate: '0deg', animation: `k-flyalong ${state.dur}ms ease-in-out forwards` }
    : { offsetPath: `path('M${rest.x} ${rest.y - 8} h0.01')`, offsetRotate: '0deg', offsetDistance: '0%' };

  return (
    <div className="pointer-events-none absolute inset-0">
      {state.mode === 'fly' && (
        <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
          <path d={state.path} fill="none" stroke={INK} strokeOpacity=".22" strokeWidth="1.5" strokeDasharray="1 6" strokeLinecap="round" />
        </svg>
      )}
      {state.mode !== 'away' && (
        <button
          type="button"
          key={`${state.mode}-${state.spot}`}
          data-mode={moving ? (state.mode === 'fly' ? 'fly' : 'zip') : 'rest'}
          aria-label="A fly buzzing around the empty fridge"
          onClick={tap}
          className="k-fly pointer-events-auto absolute left-0 top-0 grid h-[30px] w-[30px] place-items-center rounded-full focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-town-ink"
          style={style}
        >
          <FlyArt />
        </button>
      )}
    </div>
  );
}

/* ---------- Front layer: round floor mat ---------- */

/** Round rug seen at an angle: flattened circle centred at (643, 464), scalloped darker-teal edge, two cream rings. */
const SCALLOPS = Array.from({ length: 30 }, (_, i) => {
  const t = (i / 30) * Math.PI * 2;
  return { cx: 643 + Math.cos(t) * 109, cy: 464 + Math.sin(t) * 20 };
});

function FrontLayer() {
  return (
    <svg viewBox="0 0 960 540" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <ellipse cx="643" cy="470" rx="118" ry="24" fill="#1F2A44" opacity=".08" />
      {SCALLOPS.map((p, i) => <circle key={i} cx={p.cx} cy={p.cy} r="7" fill="#5FA898" />)}
      <ellipse cx="643" cy="464" rx="110" ry="21" fill="#7BBFB0" />
      <ellipse cx="643" cy="464" rx="80" ry="15" fill="none" stroke="#FDF5E0" strokeWidth="4" />
      <ellipse cx="643" cy="464" rx="46" ry="8.5" fill="none" stroke="#FDF5E0" strokeWidth="4" />
      <ellipse cx="643" cy="464" rx="11" ry="2.6" fill="#5FA898" />
    </svg>
  );
}

/* ---------- Scene ---------- */

/** 1-1: Ate Bea finds the fridge empty and sends you shopping. */
export default function Kitchen({ onDone }) {
  const typer = useTypewriter(KITCHEN_LINE);
  const next = useCallback(() => (typer.done ? onDone() : typer.skip()), [typer, onDone]);
  useAdvanceKeys(next);

  const [tip, setTip] = useState(null); // { text, x, y, key, ms }
  const [wobble, setWobble] = useState(false);
  const [wiggle, setWiggle] = useState(null); // 'left' | 'right'
  const onChair = (side) => {
    if (reduceMotion()) return;
    setWiggle(null);
    requestAnimationFrame(() => setWiggle(side));
    setTimeout(() => setWiggle(null), 480);
  };

  useEffect(() => {
    if (!tip) return undefined;
    const t = setTimeout(() => setTip(null), tip.ms);
    return () => clearTimeout(t);
  }, [tip]);

  const say = (text, x, y, ms = 1400) => setTip({ text, x, y, ms, key: Date.now() });
  const onFridge = () => {
    say('Nothing in here!', 706, 70);
    if (!reduceMotion()) { setWobble(false); requestAnimationFrame(() => setWobble(true)); setTimeout(() => setWobble(false), 550); }
  };

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Chapter 1, kitchen">
      <BackLayer
        onWindow={() => say('Nice day for shopping!', 413, 56)}
        onFridge={onFridge}
        wobble={wobble}
        onBowl={() => say('Pretty, but not a snack!', 134, 218)}
        wiggle={wiggle}
        onChair={onChair}
      />
      <Fly onBuzz={(p) => say('Bzzz!', p.x, p.y - 16, 1000)} />
      <FrontLayer />
      <div className="pointer-events-none absolute left-[167px] top-[97px] motion-safe:animate-idle"><AteBea mood="surprised" className="h-[275px]" /></div>
      <Banner>{CHAPTER_TITLE}</Banner>
      <Dialogue speaker="Ate Bea" text={KITCHEN_LINE} typer={typer} />
      <NextButton onClick={next} />

      {tip && (
        <span key={tip.key} aria-hidden className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full" style={{ left: Math.min(900, Math.max(70, tip.x)), top: tip.y }}>
          <span className="block whitespace-nowrap rounded-xl border-2 border-town-ink bg-white px-3 py-1 font-body text-[13px] font-extrabold text-town-ink shadow-[0_6px_14px_rgba(31,42,68,.15)] motion-safe:animate-pop">
            {tip.text}
          </span>
        </span>
      )}
      <p id="kitchen-tip" className="sr-only" aria-live="polite">{tip?.text}</p>
    </section>
  );
}
