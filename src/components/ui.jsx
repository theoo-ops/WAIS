import { useEffect, useState } from 'react';

/** Fixed 960x540 (16:9) stage scaled to fit the window, so layouts match the mockup 1:1 */
export function Stage({ children }) {
  const [s, setS] = useState(1);
  useEffect(() => {
    const fit = () => setS(Math.min(innerWidth / 960, innerHeight / 540));
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);
  return (
    <div className="fixed inset-0 overflow-hidden bg-wais-ink">
      <div className="absolute left-1/2 top-1/2 h-[540px] w-[960px] overflow-hidden" style={{ transform: `translate(-50%,-50%) scale(${s})` }}>
        {children}
      </div>
      <div className="fixed inset-0 z-50 hidden place-items-center bg-wais-ink p-8 text-center text-2xl font-semibold text-white portrait:max-md:grid">Rotate your device to play WAIS</div>
    </div>
  );
}

/* ---------- Shared Savvy Town backdrop ---------- */

const PASTELS = ['#F3CFA8', '#F2A29A', '#B9A8DD', '#A8DCC8', '#F7DC8A', '#A9BDE8', '#F0A3A8'];
const WIDTHS = [112, 84, 132, 96, 120, 74, 140, 102, 86, 126, 92, 116, 106, 136, 82, 118];
const HEIGHTS = [150, 112, 196, 128, 172, 100, 214, 140, 118, 186, 126, 162, 108, 204, 134, 156];
const GROUND = 240; // skyline viewBox is 1600 x 240

const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.round(v * f).toString(16).padStart(2, '0');
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
};

/** Built once at module load: pastel buildings with roof strips, window grids, doors and trees. */
const SKYLINE = (() => {
  const els = [];
  let x = -20;
  for (let i = 0; x < 1620; i++) {
    const w = WIDTHS[i % WIDTHS.length];
    const h = HEIGHTS[i % HEIGHTS.length];
    const color = PASTELS[i % PASTELS.length];
    const dark = shade(color, 0.86);
    const top = GROUND - h;
    const k = `b${i}`;
    if (i % 3 === 1) els.push(<rect key={`${k}box`} x={x + w * 0.2} y={top - 14} width={w * 0.3} height={16} rx={3} fill={dark} />);
    if (i % 4 === 2) {
      els.push(<rect key={`${k}ant`} x={x + w * 0.7} y={top - 26} width={4} height={28} rx={2} fill={dark} />);
      els.push(<circle key={`${k}led`} cx={x + w * 0.7 + 2} cy={top - 28} r={4} fill="#F06575" />);
    }
    els.push(<rect key={`${k}body`} x={x} y={top} width={w} height={h + 4} rx={6} fill={color} />);
    els.push(<rect key={`${k}roof`} x={x} y={top} width={w} height={12} rx={5} fill={dark} />);
    const ws = 13, gap = 10;
    const cols = Math.max(1, Math.floor((w - 24 + gap) / (ws + gap)));
    const startX = x + (w - (cols * ws + (cols - 1) * gap)) / 2;
    for (let wy = top + 26; wy + ws < GROUND - 42; wy += ws + gap) {
      for (let c = 0; c < cols; c++) {
        els.push(<rect key={`${k}w${wy}-${c}`} x={startX + c * (ws + gap)} y={wy} width={ws} height={ws} rx={3} fill="#fff" opacity={0.7} />);
      }
    }
    els.push(i % 2 === 0
      ? <rect key={`${k}door`} x={x + w / 2 - 12} y={GROUND - 34} width={24} height={36} rx={5} fill={dark} />
      : <rect key={`${k}shop`} x={x + 10} y={GROUND - 30} width={w - 20} height={18} rx={4} fill="#fff" opacity={0.7} />);
    x += w + (i % 3 === 0 ? 0 : 6);
  }
  [70, 300, 520, 760, 1010, 1240, 1480].forEach((tx, n) => {
    const r = n % 2 ? 17 : 21;
    els.push(<rect key={`t${n}trunk`} x={tx - 3.5} y={GROUND - 20} width={7} height={22} rx={3} fill="#8A5A3C" />);
    els.push(<circle key={`t${n}top`} cx={tx} cy={GROUND - 20 - r * 0.7} r={r} fill="#4CAF6A" />);
    els.push(<circle key={`t${n}hi`} cx={tx - r * 0.35} cy={GROUND - 24 - r} r={r * 0.38} fill="#6CC487" opacity={0.8} />);
  });
  return els;
})();

/* x = resting position (used when motion is reduced); delay places the drifting cloud there at t=0 */
const CLOUDS = [
  { top: 32, w: 144, x: 115, delay: '-18s' },
  { top: 16, w: 172, x: 400, delay: '-31s' },
  { top: 48, w: 154, x: 730, delay: '-45.4s' },
  { top: 112, w: 96, x: 575, delay: '-38.6s' },
];

function Cloud({ top, w, x, delay }) {
  return (
    <svg
      viewBox="0 0 120 60"
      className="absolute left-0 motion-safe:animate-cloud"
      style={{ top, width: w, transform: `translateX(${x}px)`, animationDelay: delay }}
    >
      <g fill="#fff">
        <circle cx="32" cy="38" r="17" /><circle cx="56" cy="27" r="23" />
        <circle cx="83" cy="33" r="19" /><circle cx="101" cy="42" r="13" />
        <rect x="15" y="36" width="98" height="20" rx="10" />
      </g>
    </svg>
  );
}

/** Shared town backdrop: sun, drifting clouds, pastel skyline, sidewalk and road (ground = 98px) */
export function Scene({ children }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-town-sky-top from-0% to-town-sky-bottom to-70%">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <svg viewBox="0 0 100 100" className="absolute left-10 top-6 w-[78px] overflow-visible">
          <circle cx="50" cy="50" r="38" fill="#FFE08A" className="origin-center [transform-box:fill-box] motion-safe:animate-halo" />
          <g stroke="#FFC94A" strokeWidth="5" strokeLinecap="round">
            {Array.from({ length: 10 }, (_, i) => <line key={i} x1="50" y1="2" x2="50" y2="9" transform={`rotate(${i * 36} 50 50)`} />)}
          </g>
          <circle cx="50" cy="50" r="27" fill="#FFC94A" />
          <circle cx="42" cy="42" r="8" fill="#FFE08A" opacity=".55" />
        </svg>
        {CLOUDS.map((c) => <Cloud key={c.x} {...c} />)}
        <svg viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-[98px] h-[144px] w-full">
          {SKYLINE}
        </svg>
        <div className="absolute inset-x-0 bottom-[76px] h-[22px] bg-town-sidewalk shadow-[inset_0_-3px_0_rgba(31,42,68,.08)]" />
        <div className="absolute inset-x-0 bottom-0 h-[76px] bg-town-road">
          <svg className="absolute left-0 top-1/2 h-1.5 w-full -translate-y-1/2">
            <line x1="-10" y1="3" x2="100%" y2="3" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray="35 33" />
          </svg>
        </div>
      </div>
      {children}
    </div>
  );
}
