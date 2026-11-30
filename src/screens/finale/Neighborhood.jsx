/* Finale backdrop (Finale-2 to Finale-11): a small neighborhood park on the 960 x 540 stage. A row of homes sits
   behind a white picket fence (base y 292); the characters stand on the grass in front. A few lively details stay
   in the background so the characters, phone, cards and dialogue keep the focus: an Aspin running along the back of
   the lawn, a cat sitting at the side, a utility pole with community flyers, and three birds on its power cable. Everything stays below 20% (y 108) so nothing reaches the banner. */

const C = { coral: '#F28B6D', mustard: '#F5C04A', teal: '#4FB3A7', cream: '#FFF1D0', terra: '#C8553D', wood: '#A56B3F', glass: '#FFF8E6' };
const D = { coral: '#D9705A', mustard: '#D9A431', teal: '#3A968B', cream: '#E3D1A8', terra: '#A8432F', wood: '#87542E' };
const STREET = 262; // base of the homes
const FENCE = 292; // fence base / start of the grass

/** [x, width, wall top, color, storeys] — homes only, a general residential street. */
const HOMES = [
  [8, 100, 170, 'coral', 2], [150, 96, 204, 'cream', 1], [272, 100, 172, 'teal', 2], [418, 104, 200, 'mustard', 1],
  [544, 98, 174, 'coral', 2], [686, 96, 204, 'cream', 1], [806, 100, 176, 'teal', 2], [930, 90, 206, 'mustard', 1],
];
const TREES = [128, 394, 664, 906];
const CABLE = [[0, 150], [460, 178], [926, 131]];
const onCable = (t) => {
  const [a, c, b] = CABLE;
  return [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * c[k] + t ** 2 * b[k]);
};

function Home({ x, w, top, color, storeys }) {
  const s = D[color];
  const win = (wx, wy) => (
    <g key={`${wx}-${wy}`}>
      <rect x={wx} y={wy} width="22" height="20" rx="2" fill={C.glass} stroke={s} strokeWidth="1.3" />
      <line x1={wx + 11} y1={wy} x2={wx + 11} y2={wy + 20} stroke={s} strokeWidth=".9" opacity=".6" />
    </g>
  );
  return (
    <g>
      <path d={`M${x - 6} ${top + 2} L${x + w / 2} ${top - 26} L${x + w + 6} ${top + 2} Z`} fill={C.terra} stroke={D.terra} strokeWidth="1.3" />
      <rect x={x} y={top} width={w} height={STREET - top} fill={C[color]} stroke={s} strokeWidth="1.3" />
      {storeys === 2 && [win(x + 14, top + 12), win(x + w - 36, top + 12)]}
      {win(x + 14, STREET - 32)}
      <rect x={x + w - 34} y={STREET - 38} width="20" height="38" rx="2" fill={C.wood} stroke={D.wood} strokeWidth="1" />
    </g>
  );
}

function Tree({ x }) {
  return (
    <g>
      <rect x={x - 4} y="214" width="8" height={STREET - 214} fill={C.wood} />
      <circle cx={x - 14} cy="214" r="17" fill="#5FA250" />
      <circle cx={x + 14} cy="214" r="17" fill="#5FA250" />
      <circle cx={x} cy="196" r="21" fill="#7CBF6A" />
    </g>
  );
}

function Fence() {
  return (
    <g>
      <rect y="268" width="960" height="5" fill="#FFFFFF" stroke="#D8D2C4" strokeWidth="1" />
      <rect y="281" width="960" height="5" fill="#FFFFFF" stroke="#D8D2C4" strokeWidth="1" />
      {Array.from({ length: 54 }, (_, i) => {
        const x = 2 + i * 18;
        return <path key={i} d={`M${x} ${FENCE} V260 L${x + 5} 254 L${x + 10} 260 V${FENCE} Z`} fill="#FFFFFF" stroke="#D8D2C4" strokeWidth="1" />;
      })}
    </g>
  );
}

/** An Aspin (native dog: slim, tan, pointed ears, curled tail) running left to right across the back of the lawn. */
function Aspin({ x, y, s = 0.8 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="20" cy="24" rx="26" ry="3.5" fill="#3E5A2E" opacity=".15" />
      <g className="park-run">
        <path d="M-6 2 q-10 -6 -6 -16 q6 -2 6 6" fill="none" stroke="#B98350" strokeWidth="4" strokeLinecap="round" />
        {/* two-pose gallop: legs stretched, then gathered under the body */}
        <path className="park-gait-a" d="M2 8 L-10 20 M8 10 L0 22 M34 8 L46 18 M30 10 L38 22" stroke="#C99467" strokeWidth="4.5" strokeLinecap="round" />
        <path className="park-gait-b" d="M4 9 L8 22 M10 10 L5 22 M30 9 L26 22 M34 9 L40 21" stroke="#C99467" strokeWidth="4.5" strokeLinecap="round" />
        <ellipse cx="18" cy="4" rx="19" ry="9" fill="#D4A26A" />
        <ellipse cx="26" cy="8" rx="7" ry="4" fill="#F1DDBE" />
        <circle cx="40" cy="-6" r="9" fill="#D4A26A" />
        <path d="M34 -13 L37 -24 L42 -13 Z" fill="#B98350" />
        <ellipse cx="49" cy="-3" rx="6" ry="4" fill="#E2BB8A" />
        <circle cx="54" cy="-4" r="2" fill="#3A2A22" />
        <circle cx="42" cy="-8" r="1.7" fill="#1F2A44" />
        <path d="M47 1 q2 3 5 1" fill="none" stroke="#3A2A22" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M33 -1 q2 4 6 3" stroke="#E5484D" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </g>
    </g>
  );
}

/** An orange tabby sitting calmly at the side of the lawn, tail curled round its paws. */
function Cat({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="17" rx="15" ry="3" fill="#3E5A2E" opacity=".15" />
      <path d="M8 15 q14 2 10 -12" fill="none" stroke="#E8964F" strokeWidth="4" strokeLinecap="round" />
      <path d="M-10 16 Q-12 -2 0 -4 Q12 -2 10 16 Z" fill="#F2A65A" />
      <path d="M-5 2 h10 M-6 7 h12" stroke="#D9843E" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="-4" cy="15" rx="3.5" ry="2" fill="#F7C79A" /><ellipse cx="4" cy="15" rx="3.5" ry="2" fill="#F7C79A" />
      <circle cx="0" cy="-11" r="8" fill="#F2A65A" />
      <path d="M-7 -15 L-7 -23 L-2 -17 Z M2 -17 L7 -23 L7 -15 Z" fill="#F2A65A" />
      <circle cx="-3" cy="-12" r="1.3" fill="#1F2A44" /><circle cx="3" cy="-12" r="1.3" fill="#1F2A44" />
      <path d="M-1.5 -8.5 q1.5 1.2 3 0" fill="none" stroke="#1F2A44" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

/** A small bird; (x, y) is where its feet grip the cable. flip faces it left. */
function Bird({ x, y, flip = false }) {
  return (
    <g transform={`translate(${x} ${y - 5}) scale(${flip ? -0.85 : 0.85} 0.85)`}>
      <path d="M-9 -3 l-6 2 6 2 z" fill="#3A6EA5" />
      <ellipse cx="0" cy="-4" rx="8" ry="6" fill="#4F95CC" />
      <circle cx="6" cy="-10" r="4.5" fill="#4F95CC" />
      <path d="M10 -10 l4 1 -4 1.5 z" fill="#F2A646" />
      <circle cx="7" cy="-11" r="1" fill="#1F2A44" />
      <ellipse cx="1" cy="-3" rx="4" ry="3" fill="#BFE0F5" />
      <path d="M-1 2 v3 M2 2 v3" stroke="#F2A646" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/** Wooden utility pole with community flyers pinned to it. */
function UtilityPole({ x }) {
  // posted neatly at reading height on the pole, well above the base and clear of the bird on the crossbar
  const flyers = [[-9, 150, 22, 26, -3, '#FFF6E0'], [-11, 182, 24, 24, 2, '#DDF3EF'], [-8, 212, 20, 22, -2, '#FDE3C2']];
  return (
    <g>
      <rect x={x - 3.5} y="118" width="7" height={344 - 118} fill="#8C7A66" />
      <rect x={x - 18} y="128" width="36" height="5" fill="#8C7A66" />
      <circle cx={x - 13} cy="126" r="2.5" fill="#C9CEDA" /><circle cx={x + 13} cy="126" r="2.5" fill="#C9CEDA" />
      {flyers.map(([dx, y, w, h, a, c], i) => (
        <g key={i} transform={`rotate(${a} ${x + dx + w / 2} ${y + h / 2})`}>
          <rect x={x + dx} y={y} width={w} height={h} rx="1" fill={c} stroke="#B9AE9C" strokeWidth=".8" />
          {[0, 1, 2].map((k) => <rect key={k} x={x + dx + 3} y={y + 6 + k * 5} width={w - (k === 2 ? 10 : 6)} height="1.8" rx=".9" fill="#9AA3B5" />)}
          <circle cx={x + dx + w / 2} cy={y + 2.5} r="1.4" fill="#E5484D" />
        </g>
      ))}
    </g>
  );
}

export default function Neighborhood({ haze = true }) {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="nb-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8ED1F0" /><stop offset="1" stopColor="#FFF3D6" />
        </linearGradient>
        <linearGradient id="nb-haze" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".22" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".78" stopColor="#fff" stopOpacity=".18" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="960" height={STREET} fill="url(#nb-sky)" />
      {[[96, 44], [826, 38]].map(([x, y]) => (
        <g key={x} fill="#fff">
          <circle cx={x} cy={y} r="11" /><circle cx={x + 14} cy={y - 6} r="14" /><circle cx={x + 30} cy={y} r="10" />
          <rect x={x - 6} y={y} width="44" height="10" rx="5" />
        </g>
      ))}
      {/* power cable from the pole, with three birds spaced along it */}
      <path d={`M${CABLE[0][0]} ${CABLE[0][1]} Q${CABLE[1][0]} ${CABLE[1][1]} ${CABLE[2][0]} ${CABLE[2][1]}`} fill="none" stroke="#7B8794" strokeWidth="1.2" opacity=".7" />
      {[[0.1, false], [0.24, true], [0.86, false]].map(([t, flip]) => {
        const [bx, by] = onCable(t);
        return <Bird key={t} x={bx} y={by} flip={flip} />;
      })}
      {/* distant rooftops, then the street of homes and trees */}
      <path d="M0 262 V214 H60 V200 H130 V218 H210 V196 H290 V212 H370 V198 H450 V216 H530 V194 H610 V210 H690 V200 H770 V216 H850 V198 H930 V212 H960 V262 Z" fill="#CFE7E3" />
      {HOMES.map(([x, w, top, color, storeys]) => <Home key={x} x={x} w={w} top={top} color={color} storeys={storeys} />)}
      {TREES.map((x) => <Tree key={x} x={x} />)}
      <rect y={STREET} width="960" height={FENCE - STREET} fill="#EAD7B5" />
      <Fence />

      {/* park lawn */}
      <rect y={FENCE} width="960" height={540 - FENCE} fill="#9BD27F" />
      <rect y={FENCE} width="960" height="10" fill="#86C26B" />
      {[[40, 330], [150, 360], [250, 318], [420, 470], [560, 330], [610, 500], [760, 470], [880, 510], [90, 480], [330, 520]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y} l-4 -8 M${x} ${y} l0 -10 M${x} ${y} l4 -8`} stroke="#79B65E" strokeWidth="2" strokeLinecap="round" />
      ))}
      {[[60, 344, '#fff'], [200, 336, '#F5C04A'], [600, 342, '#fff'], [860, 352, '#F5C04A']].map(([x, y, c]) => (
        <g key={x}><circle cx={x} cy={y} r="3" fill={c} /><circle cx={x} cy={y} r="1.2" fill="#F2A646" /></g>
      ))}

      <g className="park-dash"><Aspin x={188} y={302} /></g>
      <UtilityPole x={926} />
      <Cat x={868} y={322} />

      {haze && <rect x="250" y="0" width="510" height={FENCE} fill="url(#nb-haze)" />}
    </svg>
  );
}
