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

export function Room({ wall = '#F2E4CC', clock = true, window: showWindow = true, curtainX = null }) {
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

      {/* window with curtains */}
      {showWindow && (
        <>
          <rect x="84" y="76" width="112" height="128" fill="#A9D8F0" stroke="#fff" strokeWidth="7" />
          <circle cx="114" cy="106" r="13" fill="#FFC94A" />
          <rect x="56" y="64" width="32" height="166" rx="5" fill="#F2A29A" />
          <rect x="192" y="64" width="32" height="166" rx="5" fill="#F2A29A" />
        </>
      )}
      {curtainX !== null && <rect x={curtainX} y="62" width="34" height="182" rx="4" fill="#F2A29A" />}

      {clock && (<>
      {/* clock */}
      <circle cx="612" cy="90" r="24" fill="#fff" stroke={INK} strokeWidth="4" />
      <line x1="612" y1="90" x2="612" y2="74" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <line x1="612" y1="90" x2="624" y2="90" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <line x1="612" y1="94" x2="612" y2="71" stroke="#E5484D" strokeWidth="1.5" strokeLinecap="round" className="[transform-box:view-box] motion-safe:animate-tick" style={{ transformOrigin: '612px 90px' }} />
      <circle cx="612" cy="90" r="2.5" fill={INK} />
      </>)}

      {/* bed */}
      <rect x="750" y="298" width="230" height="34" rx="10" fill="#fff" stroke="#E2CFAF" strokeWidth="2" />
      <rect x="772" y="282" width="64" height="24" rx="10" fill="#fff" stroke="#E2CFAF" strokeWidth="2.5" />
      <rect x="750" y="318" width="230" height="70" rx="10" fill="#6E9C9A" />
      <rect x="744" y="380" width="236" height="28" rx="6" fill="#8A5A3C" />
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
            <div className="absolute left-[166px] top-[118px]"><Avatar kind={player.avatar} className="h-[252px]" /></div>
          </>
        ) : (
          <>
            <Room />
            <div className="absolute left-[268px] top-[66px]"><AteBea className="h-[300px]" /></div>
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
