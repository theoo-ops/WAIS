import { useCallback } from 'react';
import { CHAPTER6_TITLE, HR_PANEL } from '../../data/chapter6.js';
import { SirBen } from '../../components/Characters.jsx';
import { Icon } from '../../components/town.jsx';
import { Banner, Dialogue, NextButton, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';

/* Sir Ben's bank office on the 960 x 540 stage. Floor line at 70% (y 378); wainscot from 48% (y 259); executive desk
   x 20–92% with its top at 56% (y 302). Layering: wall → wainscot → certificate, plaque, clock → shelving → plant →
   Sir Ben → desk and items → camera → "Today at HR" panel → dialogue → banner → Next. */
const INK = '#1F2A44';
const FLOOR_Y = 378;
const BINDER = ['#2F3B63', '#5CBFAE', '#FDF5E0', '#C96A6A', '#9CC3E6'];

function Binders({ x, y, n, h = 46, offset = 0 }) {
  return Array.from({ length: n }, (_, i) => (
    <g key={i}>
      <rect x={x + i * 17} y={y + (46 - h)} width="14" height={h} rx="2" fill={BINDER[(i + offset) % BINDER.length]} stroke={INK} strokeWidth="1" />
      <rect x={x + i * 17 + 3} y={y + (46 - h) + 8} width="8" height="6" rx="1" fill="#fff" />
    </g>
  ));
}

function FileBox({ x, y, color }) {
  return (
    <g>
      <rect x={x} y={y} width="30" height="32" rx="2" fill={color} stroke={INK} strokeWidth="1" />
      <rect x={x + 8} y={y + 8} width="14" height="7" rx="1" fill="#fff" />
    </g>
  );
}

/** Wall, wainscot, floor, certificate, clock, shelving unit and the plant. */
function BackLayer() {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="960" height={FLOOR_Y} fill="#DDE9E4" />
      {/* wood-paneled wainscot */}
      <rect y="259" width="960" height={FLOOR_Y - 259} fill="#B07A55" />
      {Array.from({ length: 15 }, (_, i) => <line key={i} x1={32 + i * 64} y1="267" x2={32 + i * 64} y2={FLOOR_Y} stroke="#9A6A44" strokeWidth="2" />)}
      <rect y="259" width="960" height="8" fill="#C99467" />
      {/* wood floor */}
      <rect y={FLOOR_Y} width="960" height={540 - FLOOR_Y} fill="#E8D3A8" />
      {Array.from({ length: 6 }, (_, r) => {
        const y = FLOOR_Y + r * 28;
        return (
          <g key={r} stroke="#D9BF8E" strokeWidth="2">
            <line x1="0" y1={y} x2="960" y2={y} />
            {Array.from({ length: 6 }, (_, c) => <line key={c} x1={(r % 2 ? 80 : 0) + c * 160} y1={y} x2={(r % 2 ? 80 : 0) + c * 160} y2={y + 28} />)}
          </g>
        );
      })}

      {/* framed certificate (x 24–34%, y 17–31%) */}
      <rect x="230" y="92" width="96" height="75" rx="2" fill="#8A5A3C" stroke={INK} strokeWidth="1.5" />
      <rect x="236" y="98" width="84" height="63" fill="#FDF5E0" />
      <rect x="253" y="106" width="50" height="5" rx="2.5" fill="#9AA3B5" />
      {[[246, 120, 64], [246, 128, 64], [246, 136, 44]].map(([x, y, w]) => <rect key={y} x={x} y={y} width={w} height="3" rx="1.5" fill="#C9CEDA" />)}
      <path d="M300 150 L297 160 L301 157 L304 161 Z M308 150 L311 160 L307 157 L304 161 Z" fill="#2F3B63" />
      <circle cx="304" cy="148" r="7" fill="#2F3B63" />
      <circle cx="304" cy="148" r="3.5" fill="none" stroke="#fff" strokeWidth="1.2" />

      {/* wall clock (x 60–65%, y 15–26%) */}
      <circle cx="600" cy="110" r="26" fill="#fff" stroke={INK} strokeWidth="3" />
      {Array.from({ length: 12 }, (_, i) => <line key={i} x1="600" y1="88" x2="600" y2={i % 3 ? 91 : 93} stroke={INK} strokeWidth="1.6" transform={`rotate(${i * 30} 600 110)`} />)}
      <line x1="600" y1="110" x2="600" y2="97" stroke={INK} strokeWidth="3" strokeLinecap="round" transform="rotate(-60 600 110)" />
      <line x1="600" y1="110" x2="600" y2="92" stroke={INK} strokeWidth="3" strokeLinecap="round" transform="rotate(60 600 110)" />
      <circle cx="600" cy="110" r="2.5" fill={INK} />

      {/* shelving unit (x 3–19%, y 18–70%) */}
      <rect x="29" y="97" width="153" height={FLOOR_Y - 97} rx="3" fill="#8A5A3C" stroke={INK} strokeWidth="2" />
      <rect x="37" y="105" width="137" height="265" fill="#6E4630" />
      {[160, 222, 284].map((y) => <rect key={y} x="37" y={y} width="137" height="6" fill="#8A5A3C" />)}
      <Binders x={44} y={112} n={5} />
      <FileBox x={135} y={126} color="#9CC3E6" />
      <FileBox x={44} y={186} color="#FDF5E0" />
      <Binders x={84} y={174} n={4} offset={2} />
      <Binders x={44} y={236} n={3} offset={1} />
      <FileBox x={100} y={250} color="#C96A6A" />
      <FileBox x={136} y={250} color="#7BBFB0" />
      <rect x="41" y="294" width="63" height="72" rx="2" fill="#9A6A44" stroke={INK} strokeWidth="1.2" />
      <rect x="107" y="294" width="63" height="72" rx="2" fill="#9A6A44" stroke={INK} strokeWidth="1.2" />
      <rect x="97" y="322" width="3.5" height="14" rx="1.5" fill="#B8C0CC" />
      <rect x="110.5" y="322" width="3.5" height="14" rx="1.5" fill="#B8C0CC" />

      {/* small leafy plant at the far right (x 90–97%, y 47–70%) */}
      <ellipse cx="903" cy="379" rx="24" ry="4" fill={INK} opacity=".12" />
      {[-35, -18, 0, 18, 35].map((a, i) => (
        <ellipse key={a} cx="903" cy="296" rx="11" ry="42" fill={i % 2 ? '#4F9660' : '#5FA86B'} transform={`rotate(${a} 903 338)`} />
      ))}
      <path d="M886 342 H920 L916 378 H890 Z" fill="#D98B5F" />
      <rect x="883" y="336" width="40" height="8" rx="2" fill="#C47A50" />
    </svg>
  );
}

/** Executive desk with drawer stacks, the desk items, and the ceiling camera. */
function FrontLayer() {
  const drawers = (x) => [0, 1, 2].map((i) => (
    <g key={i}>
      <rect x={x} y={318 + i * 15} width="92" height="13" rx="2" fill="#84543A" stroke={INK} strokeWidth="1.2" />
      <rect x={x + 39} y={323.5 + i * 15} width="14" height="3" rx="1.5" fill="#B8C0CC" />
    </g>
  ));
  return (
    <svg viewBox="0 0 960 540" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {/* desk: plinth, front face with drawer stacks and modesty panel, top slab with a lighter front edge */}
      <rect x="198" y="364" width="679" height={FLOOR_Y - 364} fill="#5E3A26" stroke={INK} strokeWidth="1.5" />
      <rect x="192" y="302" width="691" height="64" fill="#7A4B32" stroke={INK} strokeWidth="2" />
      <rect x="192" y="302" width="691" height="6" fill="#8A5A3C" />
      <rect x="192" y="308" width="691" height="6" fill="#A06A48" />
      <rect x="192" y="302" width="691" height="12" fill="none" stroke={INK} strokeWidth="2" />
      {drawers(204)}
      {drawers(779)}
      <rect x="306" y="320" width="463" height="40" rx="2" fill="#6E4430" stroke={INK} strokeWidth="1" />

      {/* monitor seen from behind (x 24–34%) */}
      <rect x="256" y="298" width="44" height="4" rx="2" fill="#3E4757" stroke={INK} strokeWidth="1" />
      <rect x="272" y="288" width="12" height="11" fill="#4A5568" stroke={INK} strokeWidth="1" />
      <rect x="236" y="244" width="84" height="46" rx="4" fill="#4A5568" stroke={INK} strokeWidth="1.5" />
      <rect x="262" y="256" width="32" height="20" rx="3" fill="#56627A" />

      {/* folder stack (x 36–41%) */}
      <rect x="346" y="296" width="48" height="6" rx="1" fill="#B8D4EC" stroke={INK} strokeWidth="1" />
      <rect x="348" y="290" width="46" height="6" rx="1" fill="#FDF5E0" stroke={INK} strokeWidth="1" />
      <rect x="345" y="284" width="47" height="6" rx="1" fill="#7BBFB0" stroke={INK} strokeWidth="1" />

      {/* desk lamp (x 58–62%) */}
      <ellipse cx="567" cy="300" rx="11" ry="3" fill={INK} />
      <path d="M567 299 L573 272 L586 263" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M579 254 L595 262 L589 274 L573 266 Z" fill="#FDF5E0" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />

      {/* desk phone (x 64–70%) */}
      <path d="M616 302 L620 288 H666 L670 302 Z" fill="#B8C0CC" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="618" y="280" width="50" height="9" rx="4.5" fill="#A9B2BF" stroke={INK} strokeWidth="1.5" />
      {[0, 1, 2].map((c) => [0, 1].map((r) => <rect key={`${c}-${r}`} x={633 + c * 8} y={291 + r * 5} width="5" height="3" rx="1" fill="#8E98A6" />))}

      {/* silver nameplate (x 80–88%) */}
      <rect x="766" y="299" width="81" height="3" fill="#B8C0CC" />
      <rect x="768" y="285" width="77" height="15" rx="2" fill="#D3D9E1" stroke={INK} strokeWidth="1.5" />
      <text x="806.5" y="296" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="8.5" fill={INK}>SIR BEN, HR</text>

      {/* security dome camera on the ceiling corner (x 92–96%, y 0–4%) */}
      <rect x="891" y="0" width="22" height="4" fill="#F4F7FA" stroke="#9AA3B5" strokeWidth="1" />
      <path d="M892 4 A10 10 0 0 0 912 4 Z" fill="#fff" stroke="#9AA3B5" strokeWidth="1" />
      <circle cx="902" cy="9" r="3.2" fill={INK} />
    </svg>
  );
}

/** 6-2: Sir Ben hands over your first payslip. */
export default function Office({ text, onDone }) {
  const typer = useTypewriter(text);
  const next = useCallback(() => (typer.done ? onDone() : typer.skip()), [typer, onDone]);
  useAdvanceKeys(next);
  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Town Hall office, payslip day">
      <BackLayer />
      <div aria-hidden className="absolute left-[29px] top-[43px] flex h-[33px] w-[134px] items-center justify-center gap-1.5 rounded-md bg-town-teal font-body text-[12px] font-extrabold text-town-ink shadow-[0_2px_0_rgba(31,42,68,.15)]">
        <Icon.bankb className="h-4 w-4" /> Brightville Bank
      </div>
      <div className="pointer-events-none absolute left-[373px] top-[94px] motion-safe:animate-idle"><SirBen mood="concerned" className="h-[250px]" /></div>
      <FrontLayer />
      <div className="absolute left-[643px] top-[103px] h-[129px] w-[269px] rounded-[14px] border-2 border-town-teal bg-white px-4 pt-2.5 shadow-card">
        <p className="text-center font-display text-[15px] font-bold text-[#3E8E7E]">{HR_PANEL.small}</p>
        <ul className="mt-1.5 space-y-2">
          {HR_PANEL.rows.map((r) => {
            const I = Icon[r.icon];
            return (
              <li key={r.text} className="flex items-center gap-2.5 font-body text-[14px] font-extrabold text-town-ink">
                <span className={`grid h-7 w-7 place-items-center rounded-full ${r.icon === 'doc' ? 'bg-town-pink-tint' : 'bg-town-teal-tint'}`}><I className="h-4 w-4" /></span>
                {r.text}
              </li>
            );
          })}
        </ul>
      </div>
      <Dialogue speaker="Sir Ben" text={text} typer={typer} />
      <Banner>{CHAPTER6_TITLE}</Banner>
      <NextButton onClick={next} />
    </section>
  );
}
