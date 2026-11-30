import { useCallback, useState } from 'react';
import { GOALS, PROLOGUE } from '../data/game.js';
import { AteBea, Avatar } from '../components/Characters.jsx';
import { Banner, Dialogue, NextButton, ProgressDots, useAdvanceKeys, useTypewriter } from '../components/vn.jsx';

const INK = '#1F2A44';

/* ---------- Backgrounds (960 x 540) ---------- */

const CloudShape = (props) => (
  <g fill="#fff" {...props}>
    <circle cx="32" cy="38" r="17" /><circle cx="56" cy="27" r="23" />
    <circle cx="83" cy="33" r="19" /><circle cx="101" cy="42" r="13" />
    <rect x="15" y="36" width="98" height="20" rx="10" />
  </g>
);

const Tree = ({ x, y, r }) => (
  <g>
    <rect x={x - 4} y={y} width="8" height="34" rx="3" fill="#8A5A3C" />
    <circle cx={x} cy={y - r * 0.4} r={r} fill="#4CAF6A" />
    <circle cx={x - r * 0.35} cy={y - r * 0.75} r={r * 0.36} fill="#6CC487" opacity=".8" />
  </g>
);

function windowGrid(x, y, cols, rows, size = 14, gap = 12) {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    out.push(<rect key={`${x}-${r}-${c}`} x={x + c * (size + gap)} y={y + r * (size + gap)} width={size} height={size} rx="3" fill="#fff" opacity=".75" />);
  }
  return out;
}

function Street() {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="pro-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FD0EE" /><stop offset="1" stopColor="#CBE9F6" />
        </linearGradient>
      </defs>
      <rect width="960" height="380" fill="url(#pro-sky)" />

      {/* sun */}
      <g transform="translate(880 80)">
        <circle r="44" fill="#FFE08A" className="origin-center [transform-box:fill-box] motion-safe:animate-halo" />
        <g stroke="#FFC94A" strokeWidth="6" strokeLinecap="round">
          {Array.from({ length: 10 }, (_, i) => <line key={i} x1="0" y1="-50" x2="0" y2="-60" transform={`rotate(${i * 36})`} />)}
        </g>
        <circle r="32" fill="#FFC94A" />
      </g>
      <CloudShape transform="translate(360 135) scale(1.05)" />
      <CloudShape transform="translate(40 40) scale(.7)" />
      <CloudShape transform="translate(600 60) scale(.55)" opacity=".9" />

      {/* buildings */}
      <rect x="-10" y="210" width="92" height="172" fill="#F3CFA8" />
      <rect x="-10" y="210" width="92" height="12" fill="#DDB48A" />
      {windowGrid(10, 240, 2, 4)}
      <rect x="96" y="150" width="72" height="232" fill="#2F3B63" />
      <rect x="96" y="150" width="72" height="12" fill="#44507A" />
      {windowGrid(112, 178, 2, 6)}
      <rect x="248" y="228" width="84" height="154" fill="#A8DCC8" />
      <rect x="248" y="228" width="84" height="12" fill="#8CC5AF" />
      {windowGrid(264, 256, 2, 4)}

      {/* ground */}
      <rect y="372" width="960" height="60" fill="#E8D7B9" />
      <rect y="428" width="960" height="5" fill="#D6C29F" />
      <rect y="432" width="960" height="108" fill="#4B5069" />

      {/* bus stop */}
      <rect x="512" y="176" width="8" height="204" rx="3" fill={INK} />
      <rect x="470" y="118" width="92" height="64" rx="9" fill="#8FD8C8" stroke={INK} strokeWidth="3" />
      <text x="516" y="145" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="19" fill={INK}>BUS</text>
      <text x="516" y="168" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="19" fill={INK}>STOP</text>

      {/* house for rent */}
      <rect x="862" y="102" width="24" height="44" fill="#8A5A3C" stroke={INK} strokeWidth="3" />
      <rect x="662" y="206" width="268" height="170" fill="#F6E3C4" stroke={INK} strokeWidth="3" />
      <polygon points="642,210 950,210 924,134 668,134" fill="#B5534F" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {[686, 846].map((wx) => (
        <g key={wx}>
          <rect x={wx} y="242" width="60" height="60" fill="#fff" stroke="#5CBFAE" strokeWidth="4" />
          <line x1={wx + 30} y1="242" x2={wx + 30} y2="302" stroke="#5CBFAE" strokeWidth="3" />
          <rect x={wx - 3} y="304" width="66" height="10" rx="3" fill="#4CAF6A" />
        </g>
      ))}
      <rect x="766" y="286" width="60" height="90" rx="4" fill="#8A5A3C" stroke={INK} strokeWidth="2.5" />
      <rect x="776" y="298" width="40" height="28" rx="3" fill="#9C6A47" />
      <circle cx="815" cy="336" r="4" fill="#F7B96A" />
      <rect x="752" y="236" width="88" height="40" rx="9" fill="#fff" stroke="#5CBFAE" strokeWidth="2.5" />
      <text x="796" y="253" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="12" fill={INK}>Room for</text>
      <text x="796" y="268" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="12" fill={INK}>Rent</text>

      <Tree x={620} y={344} r={26} />
      <Tree x={948} y={344} r={24} />

      {/* the one bag */}
      <g>
        <path d="M348 322 v-10 a6 6 0 0 1 6 -6 h14 a6 6 0 0 1 6 6 v10" fill="none" stroke={INK} strokeWidth="3.5" />
        <rect x="336" y="320" width="50" height="56" rx="8" fill="#5B8DB8" stroke={INK} strokeWidth="3" />
        <line x1="350" y1="326" x2="350" y2="370" stroke={INK} strokeWidth="2.5" opacity=".5" />
        <line x1="372" y1="326" x2="372" y2="370" stroke={INK} strokeWidth="2.5" opacity=".5" />
      </g>
    </svg>
  );
}

/** Extra décor for the Chapter 2 "Your Home" scene. Each piece is drawn at its own layer inside Room. */
const SUN = { x: 114, y: 106, r: 13 };

function HomeWallpaper() {
  return (
    <>
      <defs>
        <pattern id="home-dots" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="4" fill="#EBD9B4" fillOpacity=".4" />
        </pattern>
      </defs>
      <rect width="960" height="370" fill="url(#home-dots)" />
    </>
  );
}

/** Glow + 12 alternating rays behind the sun, clipped to the window pane. */
function HomeSunRays() {
  const { x, y, r } = SUN;
  return (
    <>
      <defs>
        <clipPath id="home-pane"><rect x="88" y="80" width="104" height="120" /></clipPath>
        <radialGradient id="home-glow">
          <stop offset="0" stopColor="#FFF3B0" stopOpacity="1" />
          <stop offset="1" stopColor="#FFF3B0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath="url(#home-pane)">
        <circle cx={x} cy={y} r={r * 2.8} fill="url(#home-glow)" className="home-glow" opacity=".45" />
        <g className="home-rays" strokeWidth="3" strokeLinecap="round">
          {Array.from({ length: 12 }, (_, i) => {
            const long = i % 2 === 0;
            const a = (i * 30 * Math.PI) / 180;
            const r1 = r * 1.6;
            const r2 = r * (long ? 2.4 : 2.0);
            return (
              <line key={i} x1={x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={x + Math.cos(a) * r2} y2={y + Math.sin(a) * r2}
                stroke={long ? '#F7C95B' : '#FFE08A'} />
            );
          })}
        </g>
      </g>
    </>
  );
}

function HomeWindowExtras() {
  return (
    <>
      {/* frame re-drawn over the rays, plus a faint centre mullion */}
      <rect x="84" y="76" width="112" height="128" fill="none" stroke="#fff" strokeWidth="7" />
      <line x1="140" y1="80" x2="140" y2="200" stroke="#fff" strokeOpacity=".4" strokeWidth="3" />
    </>
  );
}

function HomeTiebacks() {
  return [56, 192].map((x) => (
    <g key={x}>
      <rect x={x - 1} y="169" width="34" height="8" rx="4" fill="#F7EBD8" />
      <circle cx={x + 16} cy="173" r="3.5" fill="#E8A857" />
    </g>
  ));
}

function HomeSill() {
  return (
    <g>
      <rect x="43" y="232" width="183" height="8" rx="2" fill="#B9834F" />
      <rect x="45" y="240" width="179" height="3" rx="1" fill="#9A6A3C" />
      {/* yellow cup, left end */}
      <rect x="54" y="220" width="12" height="12" rx="2.5" fill="#F7C95B" />
      <path d="M66 223 q6 0 6 4 q0 4 -6 4" fill="none" stroke="#F7C95B" strokeWidth="2.5" />
      {/* terracotta pot with three round leaves, right end */}
      <circle cx="202" cy="210" r="6" fill="#5FA86B" />
      <circle cx="212" cy="206" r="6.5" fill="#5FA86B" />
      <circle cx="221" cy="211" r="5.5" fill="#5FA86B" />
      <path d="M199 216 H223 L220 232 H202 Z" fill="#D98B5F" />
      <rect x="197" y="214" width="28" height="5" rx="2" fill="#C2774E" />
    </g>
  );
}

function HomeWallCluster() {
  return (
    <g>
      {/* framed piggy-bank picture (x 51–57%, y 25–42%) */}
      <rect x="490" y="135" width="57" height="92" rx="4" fill="#B9834F" />
      <rect x="496" y="141" width="45" height="80" rx="2" fill="#FDF5E0" />
      <circle cx="518" cy="166" r="6" fill="#F7C95B" />
      <line x1="515" y1="166" x2="521" y2="166" stroke="#E0A93E" strokeWidth="1.5" />
      <ellipse cx="518" cy="194" rx="15" ry="11" fill="#F4A6C0" />
      <path d="M509 185 l3 -6 l4 5 z" fill="#F4A6C0" />
      <circle cx="531" cy="195" r="4" fill="#EF93B2" />
      <rect x="514" y="183" width="9" height="2.5" rx="1.2" fill={INK} />
      <circle cx="526" cy="190" r="1.3" fill={INK} />
      <rect x="509" y="203" width="4" height="6" rx="1.5" fill="#F4A6C0" />
      <rect x="523" y="203" width="4" height="6" rx="1.5" fill="#F4A6C0" />

      {/* floating shelf (x 59–70%, y 45–46.5%) with books, plant, mug */}
      <path d="M582 251 h7 l-7 10 z" fill="#9A6A3C" />
      <path d="M656 251 h7 l0 10 z" fill="#9A6A3C" />
      <rect x="566" y="243" width="106" height="6" rx="2" fill="#B9834F" />
      <rect x="566" y="248" width="106" height="2.5" rx="1" fill="#9A6A3C" />
      {[[573, 236, 34, '#E8A857'], [576, 229, 30, '#7BBFB0'], [574, 222, 32, '#E5A59B']].map(([x, y, w, c]) => (
        <g key={c}>
          <rect x={x} y={y} width={w} height="7" rx="1.5" fill={c} />
          <rect x={x + w - 4} y={y + 1.5} width="3" height="4" fill="#fff" opacity=".6" />
        </g>
      ))}
      <circle cx="628" cy="226" r="9" fill="#5FA86B" />
      <circle cx="625" cy="223" r="3" fill="#7CC489" />
      <path d="M620 232 H636 L634 243 H622 Z" fill="#FDF5E0" />
      <rect x="649" y="233" width="11" height="10" rx="2" fill="#fff" stroke="#E2CFAF" strokeWidth="1" />
      <path d="M660 236 q4 0 4 3 q0 3 -4 3" fill="none" stroke="#fff" strokeWidth="2" />

      {/* wall calendar (x 70.5–77%, y 24–40%) */}
      <g aria-hidden>
        <rect x="677" y="130" width="62" height="86" rx="4" fill="#fff" />
        <rect x="677" y="130" width="62" height="16" rx="4" fill="#E8A857" />
        <rect x="677" y="140" width="62" height="6" fill="#E8A857" />
        {Array.from({ length: 28 }, (_, i) => {
          const cx = 684 + (i % 7) * 7.3;
          const cy = 154 + Math.floor(i / 7) * 14;
          return <rect key={i} x={cx} y={cy} width="5" height="5" rx="1" fill="#D6DAE2" />;
        })}
        {[[2, 0], [5, 1], [3, 2]].map(([c, r]) => <circle key={`${c}${r}`} cx={686.5 + c * 7.3} cy={156.5 + r * 14} r="2.2" fill="#E8A857" />)}
        <path d={`M${684 + 5 * 7.3} ${154 + 3 * 14 + 2.5} l1.8 1.8 l3.4 -3.6`} fill="none" stroke="#5CBFAE" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="677" y="130" width="62" height="86" rx="4" fill="none" stroke={INK} strokeWidth="3" />
        <rect x="690" y="125" width="4" height="10" rx="2" fill={INK} />
        <rect x="722" y="125" width="4" height="10" rx="2" fill={INK} />
      </g>
    </g>
  );
}

function HomeBedExtras() {
  return (
    <>
      <circle cx="852" cy="296" r="12" fill="#E8A857" />
      <rect x="752" y="321" width="226" height="4" rx="2" fill="#FDF5E0" />
    </>
  );
}

function HomeFloorExtras() {
  // round rug (x 38–64%, y 83–97%) with a scalloped edge
  const scallops = Array.from({ length: 30 }, (_, i) => {
    const t = (i / 30) * Math.PI * 2;
    return [490 + Math.cos(t) * 118, 486 + Math.sin(t) * 33];
  });
  return (
    <>
      <ellipse cx="490" cy="492" rx="126" ry="38" fill="#1F2A44" opacity=".08" />
      {scallops.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r="6.5" fill="#5FA898" />)}
      <ellipse cx="490" cy="486" rx="119" ry="34" fill="#7BBFB0" />
      <ellipse cx="490" cy="486" rx="86" ry="24" fill="none" stroke="#FDF5E0" strokeWidth="4" />
      <ellipse cx="490" cy="486" rx="50" ry="14" fill="none" stroke="#FDF5E0" strokeWidth="4" />

      {/* potted floor plant (x 2–9.5%, y 49–70%) */}
      <ellipse cx="55" cy="380" rx="27" ry="5" fill="#1F2A44" opacity=".12" />
      <g className="home-plant">
        {[[-30, 70, '#4F9660'], [-14, 92, '#5FA86B'], [2, 100, '#4F9660'], [16, 90, '#5FA86B'], [30, 72, '#4F9660'], [-4, 80, '#5FA86B']].map(([rot, len, c], i) => (
          <ellipse key={i} cx="55" cy={340 - len / 2} rx="9" ry={len / 2} fill={c} transform={`rotate(${rot} 55 340)`} />
        ))}
      </g>
      <path d="M36 344 H74 L69 378 H41 Z" fill="#D98B5F" />
      <rect x="32" y="337" width="46" height="9" rx="3" fill="#C2774E" />
    </>
  );
}

export function Room({ wall = '#F2E4CC', clock = true, window: showWindow = true, curtainX = null, homeDetails = false, clockX = 612 }) {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="960" height="380" fill={wall} />
      <rect y="370" width="960" height="12" fill="#E2CFAF" />
      <rect y="380" width="960" height="160" fill="#B9834F" />
      {[402, 426, 450, 474, 498, 522].map((y, i) => (
        <g key={y} stroke="#9A6A3C" strokeWidth="2" opacity=".55">
          <line x1="0" y1={y} x2="960" y2={y} />
          <line x1={(i * 173) % 900 + 40} y1={y - 24} x2={(i * 173) % 900 + 40} y2={y} />
        </g>
      ))}
      {homeDetails && <HomeWallpaper />}

      {/* window with curtains */}
      {showWindow && (
        <>
          <rect x="84" y="76" width="112" height="128" fill="#A9D8F0" stroke="#fff" strokeWidth="7" />
          {homeDetails && <HomeSunRays />}
          <circle cx="114" cy="106" r="13" fill="#FFC94A" />
          {homeDetails && <HomeWindowExtras />}
          <rect x="56" y="64" width="32" height="166" rx="5" fill="#F2A29A" />
          <rect x="192" y="64" width="32" height="166" rx="5" fill="#F2A29A" />
          {homeDetails && <HomeTiebacks />}
          {homeDetails && <HomeSill />}
        </>
      )}
      {homeDetails && <HomeWallCluster />}
      {curtainX !== null && <rect x={curtainX} y="62" width="34" height="182" rx="4" fill="#F2A29A" />}

      {clock && (<>
      {/* clock */}
      <circle cx={clockX} cy="90" r="24" fill="#fff" stroke={INK} strokeWidth="4" />
      <line x1={clockX} y1="90" x2={clockX} y2="74" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <line x1={clockX} y1="90" x2={clockX + 12} y2="90" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <line x1={clockX} y1="94" x2={clockX} y2="71" stroke="#E5484D" strokeWidth="1.5" strokeLinecap="round" className="[transform-box:view-box] motion-safe:animate-tick" style={{ transformOrigin: `${clockX}px 90px` }} />
      <circle cx={clockX} cy="90" r="2.5" fill={INK} />
      </>)}

      {/* bed */}
      <rect x="750" y="298" width="230" height="34" rx="10" fill="#fff" stroke="#E2CFAF" strokeWidth="2" />
      <rect x="772" y="282" width="64" height="24" rx="10" fill="#fff" stroke="#E2CFAF" strokeWidth="2.5" />
      <rect x="750" y="318" width="230" height="70" rx="10" fill="#6E9C9A" />
      <rect x="744" y="380" width="236" height="28" rx="6" fill="#8A5A3C" />
      {homeDetails && <HomeBedExtras />}
      {homeDetails && <HomeFloorExtras />}
    </svg>
  );
}

/* ---------- Props shown beside Ate Bea ---------- */

const Lock = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y} r="8" fill="#fff" stroke={INK} strokeWidth="1.5" />
    <path d={`M${x - 3} ${y - 0.5} v-2.5 a3 3 0 0 1 6 0 v2.5`} fill="none" stroke={INK} strokeWidth="1.6" />
    <rect x={x - 4.5} y={y - 1} width="9" height="6.5" rx="1.5" fill={INK} />
  </g>
);

const MAP_HOUSES = [
  { x: 30, y: 20, c: '#F2A29A', open: true }, { x: 115, y: 20, c: '#F7DC8A' }, { x: 200, y: 20, c: '#A9BDE8' },
  { x: 30, y: 104, c: '#F3CFA8' }, { x: 115, y: 104, c: '#B9A8DD' }, { x: 200, y: 104, c: '#A8DCC8' },
];

function TownMap() {
  return (
    <div className="absolute left-[500px] top-[104px] flex h-[238px] w-[315px] flex-col items-center rounded-[18px] border-[3px] border-town-teal bg-vn-box px-3.5 pb-3.5 pt-2.5 shadow-[0_6px_14px_rgba(31,42,68,.15)]">
      <h3 className="font-display text-[20px] font-bold leading-tight text-town-ink">Town Map</h3>
      <svg viewBox="0 0 280 160" className="mt-1.5 w-full flex-1 rounded-[10px]" role="img" aria-label="Town map: one building is open, the rest are padlocked">
        <rect width="280" height="160" rx="10" fill="#CFEBD5" />
        <rect y="70" width="280" height="22" fill="#E8C9B9" />
        <line x1="6" y1="81" x2="274" y2="81" stroke="#fff" strokeWidth="2.5" strokeDasharray="10 8" strokeLinecap="round" />
        {[[12, 60], [96, 62], [182, 60], [268, 62], [12, 146], [96, 148], [182, 146], [268, 148]].map(([tx, ty]) => (
          <circle key={`${tx}-${ty}`} cx={tx} cy={ty - 6} r="6" fill="#4CAF6A" />
        ))}
        {MAP_HOUSES.map(({ x, y, c, open }) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y + 14} width="50" height="30" rx="3" fill={c} />
            <rect x={x - 3} y={y + 8} width="56" height="9" rx="3" fill="#B5534F" />
            <rect x={x + 20} y={y + 30} width="10" height="14" rx="2" fill="#8A5A3C" />
            <rect x={x + 6} y={y + 22} width="9" height="7" rx="1.5" fill="#fff" opacity=".85" />
            <rect x={x + 35} y={y + 22} width="9" height="7" rx="1.5" fill="#fff" opacity=".85" />
            <rect x={x + 6} y={y + 47} width="38" height="6" rx="3" fill={INK} opacity=".75" />
            {open ? (
              <g>
                <circle cx={x + 25} cy={y} r="8" fill="#F2A646" stroke={INK} strokeWidth="1.5" />
                <path d={`M${x + 25} ${y - 4.5} l1.4 2.9 3.2.5-2.3 2.2.5 3.2-2.8-1.5-2.8 1.5.5-3.2-2.3-2.2 3.2-.5z`} fill={INK} />
              </g>
            ) : <Lock x={x + 25} y={y} />}
          </g>
        ))}
      </svg>
    </div>
  );
}

function Money() {
  return (
    <div className="absolute left-[548px] top-[176px] grid h-[112px] w-[268px] place-items-center rounded-[18px] border-4 border-vn-money-edge bg-vn-money shadow-[0_6px_14px_rgba(31,42,68,.15)] motion-safe:animate-pop">
      <span className="pt-2 font-display text-[64px] font-bold leading-none text-town-ink">₱500</span>
    </div>
  );
}

function Phone() {
  return (
    <div className="absolute left-[520px] top-[100px] h-[245px] w-[210px]">
      <span aria-hidden className="absolute left-0 top-[92px] h-[44px] w-[16px] -rotate-12 rounded-md bg-vn-alert motion-safe:animate-pulse" />
      <span aria-hidden className="absolute left-[14px] top-[108px] h-[28px] w-[10px] -rotate-12 rounded-md bg-vn-alert opacity-70" />
      <span aria-hidden className="absolute right-0 top-[92px] h-[44px] w-[16px] rotate-12 rounded-md bg-vn-alert motion-safe:animate-pulse" />
      <span aria-hidden className="absolute right-[14px] top-[108px] h-[28px] w-[10px] rotate-12 rounded-md bg-vn-alert opacity-70" />
      <div className="absolute left-[34px] top-0 h-full w-[142px] origin-bottom rounded-[24px] bg-town-ink p-[9px] shadow-[0_6px_14px_rgba(31,42,68,.2)] motion-safe:animate-buzz">
        <div className="relative h-full rounded-[17px] bg-[#EAF4FB] px-2.5 pt-6 text-left">
          <span aria-hidden className="absolute left-1/2 top-2 h-1.5 w-10 -translate-x-1/2 rounded-full bg-town-ink" />
          <p className="font-body text-[11px] font-bold text-town-muted">Unknown number</p>
          <p className="mt-2 rounded-xl rounded-tl-sm border-2 border-town-teal bg-white px-2.5 py-2 font-body text-[13px] font-extrabold leading-snug text-town-ink">
            Congrats! Claim your welcome gift.
          </p>
        </div>
      </div>
    </div>
  );
}

const STAGGER = ['[animation-delay:120ms]', '[animation-delay:240ms]', '[animation-delay:360ms]'];

function Goal() {
  return (
    <div className="absolute left-[482px] top-[110px] flex h-[232px] w-[318px] flex-col items-center rounded-[18px] border-[3px] border-town-teal bg-white px-5 pt-3 shadow-[0_6px_14px_rgba(31,42,68,.15)]">
      <h3 className="font-display text-[26px] font-extrabold leading-tight text-town-ink">Your goal</h3>
      <ul className="mt-2.5 flex w-full flex-col gap-2.5">
        {GOALS.map((g, i) => (
          <li key={g} className={`rounded-xl border-2 border-town-teal bg-town-mint py-2 text-center font-body text-[15px] font-extrabold text-town-ink motion-safe:animate-pop ${STAGGER[i]}`}>
            {g}
          </li>
        ))}
      </ul>
    </div>
  );
}

const PROPS = { map: TownMap, money: Money, phone: Phone, goal: Goal };

/* ---------- Scene ---------- */

export default function Prologue({ player, onDone }) {
  const [i, setI] = useState(0);
  const beat = PROLOGUE[i];
  const speaker = beat.speaker === 'player' ? player.name || 'You' : beat.speaker;
  const typer = useTypewriter(beat.text);
  const Prop = beat.prop && PROPS[beat.prop];

  const next = useCallback(() => {
    if (!typer.done) return typer.skip(); // first press finishes the line
    if (i === PROLOGUE.length - 1) return onDone();
    setI(i + 1);
  }, [typer, i, onDone]);
  useAdvanceKeys(next);

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Prologue">
      <div key={beat.place} className="absolute inset-0 motion-safe:animate-fade">
        {beat.place === 'street' ? (
          <>
            <Street />
            <div className="absolute left-[166px] top-[118px]"><Avatar kind={player.avatar} mood={beat.mood} className="h-[252px]" /></div>
          </>
        ) : (
          <>
            <Room />
            <div className="absolute left-[268px] top-[66px]"><AteBea mood={beat.mood} className="h-[300px]" /></div>
          </>
        )}
      </div>

      {Prop && <div key={i} className="absolute inset-0 z-10 motion-safe:animate-fade"><Prop /></div>}

      <Banner>{beat.banner}</Banner>
      <Dialogue speaker={speaker} text={beat.text} typer={typer} />
      <ProgressDots total={PROLOGUE.length} current={i} />
      <NextButton onClick={next} />
    </section>
  );
}
