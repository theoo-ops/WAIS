import { useCallback } from 'react';
import { CHAPTER5_TITLE, PANELS } from '../../data/chapter5.js';
import { MsCarla } from '../../components/Characters.jsx';
import { Icon } from '../../components/town.jsx';
import { Banner, Dialogue, NextButton, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';

/* Brightville Bank interior on the 960 x 540 stage. The wall meets the floor at y 340, behind the counter; the counter
   (x 9–91%, top at 58% / y 313) stands on the floor with its base at 69% (y 373) and a soft shadow.
   Layering: wall → ceiling band and glows → plaque, tiles and info panel → hanging board → plant → Ms. Carla →
   counter → laptop and pencil holder → dialogue → banner → Next. */
const FLOOR_Y = 373; // counter base and plant
const WALL_Y = 340; // wall/floor line behind the counter
const VP = { x: 480, y: 40 }; // floor-tile vanishing point
const ROWS = [WALL_Y, 356, 376, 402, 434, 474, 524];
const LIGHTS = [96, 259, 480, 701, 864]; // x 10%, 27%, 50%, 73%, 90%
const LEAVES = [[-24, 58], [-15, 68], [-6, 73], [3, 70], [12, 66], [21, 57], [-1, 62]]; // [angle°, length]

/** Wall, ceiling band with recessed lights and soft glows, hanging board, wood floor and the tall plant. */
function BackLayer() {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="bank-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".12" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="960" height={WALL_Y} fill="#DDE9E4" />
      <rect y={WALL_Y - 6} width="960" height="6" fill="#C9D6D1" />
      {/* tiled floor in gentle perspective: rows widen toward the viewer, joints converge on a vanishing point */}
      <clipPath id="bank-floor"><rect y={WALL_Y} width="960" height={540 - WALL_Y} /></clipPath>
      <rect y={WALL_Y} width="960" height={540 - WALL_Y} fill="#E8D3A8" />
      <g clipPath="url(#bank-floor)" stroke="#D9BF8E" strokeWidth="2">
        {ROWS.slice(1).map((y) => <line key={y} x1="0" y1={y} x2="960" y2={y} />)}
        {Array.from({ length: 25 }, (_, i) => {
          const x0 = -480 + i * 80;
          const x1 = VP.x + (x0 - VP.x) * ((540 - VP.y) / (WALL_Y - VP.y));
          return <line key={i} x1={x0} y1={WALL_Y} x2={x1} y2="540" />;
        })}
      </g>
      {/* ceiling band, recessed lights and their faint downward glow */}
      {LIGHTS.map((x) => <path key={x} d={`M${x - 18} 22 L${x + 18} 22 L${x + 70} 250 L${x - 70} 250 Z`} fill="url(#bank-glow)" />)}
      <rect width="960" height="32" fill="#CFDAD6" />
      <rect y="30" width="960" height="3" fill="#B9C7C2" />
      {LIGHTS.map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="16" rx="24" ry="6.5" fill="#9FB0AB" />
          <ellipse cx={x} cy="16" rx="20" ry="4.6" fill="#fff" />
        </g>
      ))}
      {/* hanging information board, top-left (x 64–237, y 58–101), above the plaque */}
      <g className="bank-board">
        <line x1="84" y1="33" x2="84" y2="59" stroke="#8A97A8" strokeWidth="1.6" />
        <line x1="217" y1="33" x2="217" y2="59" stroke="#8A97A8" strokeWidth="1.6" />
        <rect x="64" y="58" width="173" height="43" rx="8" fill="#FDF5E0" stroke="#1F2A44" strokeWidth="2.5" />
        <rect x="69" y="63" width="163" height="33" rx="5" fill="none" stroke="#5CBFAE" strokeWidth="1.2" />
        <circle cx="84" cy="60" r="3" fill="#5CBFAE" />
        <circle cx="217" cy="60" r="3" fill="#5CBFAE" />
        <text x="150.5" y="77" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="12.5" fill="#1F2A44">Save a little.</text>
        <text x="150.5" y="92" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="12.5" fill="#1F2A44">Stay safe.</text>
      </g>
      {/* tall plant at the far left (x 0.5–6.5%, y 34–69%) */}
      <ellipse cx="34" cy={FLOOR_Y} rx="26" ry="5" fill="#1F2A44" opacity=".12" />
      <g className="bank-plant">
        {LEAVES.map(([a, len], i) => (
          <ellipse key={i} cx="34" cy={330 - len} rx="6.5" ry={len} fill={i % 2 ? '#4F9660' : '#5FA86B'} transform={`rotate(${a} 34 330)`} />
        ))}
      </g>
      <path d="M15 332 H53 L48 372 H20 Z" fill="#D98B5F" />
      <rect x="12" y="324" width="44" height="10" rx="3" fill="#C47A50" />
    </svg>
  );
}

/** Blue-and-gray counter seen from the customer side, with the pear-logo laptop (back lid) and pencil holder. */
function FrontLayer() {
  return (
    <svg viewBox="0 0 960 540" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {/* soft contact shadow where the counter stands on the floor */}
      <ellipse cx="480" cy="374" rx="414" ry="7" fill="#1F2A44" opacity=".16" />
      {/* countertop sliver: a touch wider at the front edge */}
      <path d="M96 313 H864 L874 321 H86 Z" fill="#C9D1DC" />
      <rect x="86" y="321" width="788" height="11" fill="#A7B2C2" />
      <rect x="86" y="332" width="788" height="33" fill="#4F7FB8" />
      <rect x="86" y="332" width="788" height="3" fill="#6B96CB" />
      {[217, 349, 480, 611, 743].map((x) => <line key={x} x1={x} y1="336" x2={x} y2="365" stroke="#3F6A9C" strokeWidth="2" />)}
      <rect x="86" y="365" width="788" height="8" fill="#8A97A8" />

      {/* open laptop in three-quarter rear view, screen turned toward Ms. Carla: we see the back of the lid with the
          pear logo, its left edge, the hinge, and a sliver of the keyboard deck reaching back toward her */}
      <ellipse cx="592" cy="321" rx="84" ry="3.5" fill="#1F2A44" opacity=".14" />
      {/* keyboard deck (far side of the hinge) with a few key rows */}
      <path d="M570 320 L510 315 L608 309 L668 314 Z" fill="#A9B2BF" />
      <path d="M570 320 L510 315 L510 317 L570 322.5 Z" fill="#8E98A6" />
      <path d="M520 315.2 L566 318.6 M528 313.9 L567 316.6 M538 312.8 L568 314.8" stroke="#5B6475" strokeWidth="1.3" strokeLinecap="round" />
      {/* lid: left edge, back face, hinge */}
      <path d="M570 320 L573 252 L570 252.6 L567 320 Z" fill="#D3D9E1" />
      <path d="M570 320 L573 252 Q573.2 249 576 248.7 L668.5 246.3 Q672 246.2 671.9 249.5 L668 314 Z" fill="#B8C0CC" />
      <path d="M570 320 L668 314" stroke="#8E98A6" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(621 283) skewY(-3.5) scale(1.25) translate(-634 -296)">
        <circle cx="634" cy="300.5" r="8.5" fill="#F4F7FA" />
        <circle cx="634" cy="291.5" r="5.8" fill="#F4F7FA" />
        <rect x="633.2" y="282.5" width="1.6" height="5" rx=".8" fill="#9A7A55" />
        <ellipse cx="638.5" cy="285" rx="3.6" ry="1.8" fill="#7CBF6A" transform="rotate(-30 638.5 285)" />
      </g>

      {/* pencil holder (x 82–87%) */}
      <ellipse cx="811" cy="319" rx="19" ry="3" fill="#1F2A44" opacity=".14" />
      {[[802, 281, -9, '#F2A646'], [811, 276, 0, '#F7C95B'], [820, 283, 9, '#4F95CC']].map(([x, y, a, c]) => (
        <g key={c} transform={`rotate(${a} ${x} 310)`}>
          <rect x={x - 2.5} y={y + 6} width="5" height="24" fill={c} />
          <path d={`M${x - 2.5} ${y + 6} L${x} ${y} L${x + 2.5} ${y + 6} Z`} fill="#F3D9B1" />
          <path d={`M${x - 0.8} ${y + 2} L${x} ${y} L${x + 0.8} ${y + 2} Z`} fill="#1F2A44" />
        </g>
      ))}
      <rect x="796" y="296" width="30" height="22" rx="3" fill="#5CBFAE" />
      <rect x="796" y="306" width="30" height="3" fill="#4AA898" />
      <ellipse cx="811" cy="296.5" rx="15" ry="2.6" fill="#8FD9CB" />
    </svg>
  );
}

/** "Brightville Bank" plaque and its two icon tiles at the left. */
function Plaque() {
  return (
    <div aria-hidden>
      <div className="absolute left-[71px] top-[130px] flex h-[36px] w-[160px] items-center gap-2 rounded-lg bg-[#3E8E7E] px-3 font-body text-[13px] font-extrabold text-white shadow-[0_3px_0_rgba(31,42,68,.15)]">
        <Icon.bankb className="h-4 w-4" /> Brightville Bank
      </div>
      {[Icon.coin, Icon.lock].map((I, i) => (
        <span key={i} className="absolute top-[186px] grid h-[54px] w-[54px] place-items-center rounded-xl border-2 border-[#F2C48F] bg-[#FCE9D2]" style={{ left: 89 + i * 70 }}>
          <I className={`h-6 w-6 ${i ? 'text-[#3E8E7E]' : 'text-[#E8A857]'}`} />
        </span>
      ))}
    </div>
  );
}

/** Right-hand panel (x 70–95%, y 18–40%): "Today at the bank" or "Bank Rules". Compact so it clears the laptop. */
function InfoPanel({ panel }) {
  return (
    <div className="absolute left-[676px] top-[96px] w-[236px] rounded-[14px] border-2 border-town-teal bg-white px-4 pb-3.5 pt-2.5 shadow-card">
      {panel.title
        ? <h3 className="border-b-2 border-town-teal-tint pb-1.5 text-center font-display text-[17px] font-bold leading-tight text-[#3E8E7E]">{panel.title}</h3>
        : <p className="border-b-2 border-town-teal-tint pb-1.5 font-display text-[13px] font-bold leading-tight text-[#3E8E7E]">{panel.small}</p>}
      <ul className="mt-2.5 space-y-2">
        {panel.rows.map((r) => {
          const I = Icon[r.icon];
          return (
            <li key={r.text} className="flex items-center gap-2.5 font-body text-[13.5px] font-extrabold leading-tight text-town-ink">
              <span className={`grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full ${r.icon === 'piggy' ? 'bg-town-pink-tint' : 'bg-town-teal-tint'}`}><I className="h-[15px] w-[15px]" /></span>
              {r.text}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 5-2 (welcome) and 5-7 (bank rules): Ms. Carla behind the counter. */
export default function BankScene({ kind, text, onDone }) {
  const typer = useTypewriter(text);
  const next = useCallback(() => (typer.done ? onDone() : typer.skip()), [typer, onDone]);
  useAdvanceKeys(next);
  return (
    <section className="absolute inset-0 overflow-hidden" aria-label={kind === 'rules' ? 'Brightville Bank, bank rules' : 'Brightville Bank, welcome'}>
      <BackLayer />
      <Plaque />
      <InfoPanel panel={PANELS[kind]} />
      <div className="pointer-events-none absolute left-[384px] top-[90px] motion-safe:animate-idle"><MsCarla mood={kind === 'rules' ? 'serious' : 'smile'} className="h-[260px]" /></div>
      <FrontLayer />
      <Dialogue speaker="Ms. Carla" text={text} typer={typer} />
      <Banner>{CHAPTER5_TITLE}</Banner>
      <NextButton onClick={next} />
    </section>
  );
}
