import { useCallback, useEffect, useState } from 'react';
import { useBuzz } from '../../audio/SoundContext.jsx';
import { CHECKLIST_DISPLAY, EVIDENCE, STORY } from '../../data/chapter3.js';
import { AteBea, KuyaJun } from '../../components/Characters.jsx';
import { Icon } from '../../components/town.jsx';
import { Banner, Dialogue, NextButton, ProgressDots, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';
import { Room } from '../Prologue.jsx';
import { Sun } from '../../components/Sun.jsx';

const INK = '#1F2A44';

/* ---------- Internet Cafe room (positions follow the Chapter 3 reference) ---------- */

/** Monitor sitting on the desk: navy bezel, light-blue screen with abstract content. */
function Monitor({ x, w = 116, deskTop }) {
  const h = Math.round(w * 0.62);
  const y = deskTop - h - 8;
  return (
    <g>
      <rect x={x + w / 2 - 6} y={y + h} width="12" height="8" fill={INK} />
      <rect x={x} y={y} width={w} height={h} rx="6" fill="#2B3250" />
      <rect x={x + 7} y={y + 7} width={w - 14} height={h - 14} rx="3" fill="#DCEBFA" />
      <rect x={x + 14} y={y + 15} width={w * 0.5} height="6" rx="3" fill="#7FA6CF" />
      <rect x={x + 14} y={y + 27} width={w * 0.7} height="5" rx="2.5" fill="#B5CDE6" />
      <rect x={x + 14} y={y + 38} width={w * 0.62} height="5" rx="2.5" fill="#B5CDE6" />
      <rect x={x + 14} y={y + 49} width={w * 0.28} height={h - 64} rx="3" fill="#A8C7E6" />
    </g>
  );
}

/** The player's phishing evidence on the desk: two printed pages and two phone-shaped cards. */
function Evidence({ deskTop }) {
  const pageY = deskTop - 52;
  const phoneY = deskTop - 80;
  return (
    <g>
      {[575, 672].map((x) => (
        <g key={x}>
          <rect x={x} y={pageY} width="86" height="52" rx="3" fill="#fff" stroke={INK} strokeWidth="2" />
          <rect x={x + 8} y={pageY + 8} width="44" height="5" rx="2.5" fill="#C9CEDA" />
          <rect x={x + 8} y={pageY + 18} width="70" height="10" rx="2" fill="none" stroke="#E5484D" strokeWidth="2" />
          <rect x={x + 8} y={pageY + 34} width="56" height="4" rx="2" fill="#C9CEDA" />
          <rect x={x + 8} y={pageY + 42} width="64" height="4" rx="2" fill="#C9CEDA" />
        </g>
      ))}
      {[778, 846].map((x) => (
        <g key={x}>
          <rect x={x} y={phoneY} width="44" height="80" rx="8" fill="#fff" stroke={INK} strokeWidth="2.5" />
          <rect x={x + 15} y={phoneY + 5} width="14" height="3" rx="1.5" fill={INK} />
          <rect x={x + 6} y={phoneY + 16} width="32" height="20" rx="5" fill="none" stroke="#E5484D" strokeWidth="2" />
          <rect x={x + 6} y={phoneY + 44} width="24" height="4" rx="2" fill="#C9CEDA" />
          <rect x={x + 6} y={phoneY + 53} width="30" height="4" rx="2" fill="#C9CEDA" />
        </g>
      ))}
    </g>
  );
}

const WOOD = { line: '#5C3B26', top: '#A8704A', front: '#8A5A3C', panel: '#966443', light: '#C08A5C' };

/** Large window on the right wall: wooden frame, cross bars, simple sky with a cloud, hills and the game's sun. */
function CafeWindow({ x = 716, y = 84, w = 210, h = 168 }) {
  const midX = x + w / 2;
  const midY = y + h * 0.55;
  return (
    <g>
      <defs>
        <linearGradient id="cafe-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FD0EE" /><stop offset="1" stopColor="#D4EEF8" />
        </linearGradient>
        <clipPath id="cafe-pane"><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <rect x={x} y={y} width={w} height={h} fill="url(#cafe-sky)" />
      <g clipPath="url(#cafe-pane)">
        <Sun x={x + w - 46} y={y + 40} r={15} />
        <g fill="#fff"><circle cx={x + 40} cy={y + 46} r="11" /><circle cx={x + 54} cy={y + 39} r="14" /><circle cx={x + 70} cy={y + 46} r="10" /><rect x={x + 30} y={y + 46} width="50" height="9" rx="4.5" /></g>
        <path d={`M${x} ${y + h} V${y + h - 34} Q${x + 60} ${y + h - 62} ${x + 120} ${y + h - 38} Q${x + 170} ${y + h - 56} ${x + w} ${y + h - 40} V${y + h} Z`} fill="#A6D88B" />
        <path d={`M${x} ${y + h} V${y + h - 16} Q${x + 90} ${y + h - 34} ${x + w} ${y + h - 14} V${y + h} Z`} fill="#86C26B" />
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={WOOD.front} strokeWidth="10" />
      <line x1={midX} y1={y} x2={midX} y2={y + h} stroke={WOOD.front} strokeWidth="6" />
      <line x1={x} y1={midY} x2={x + w} y2={midY} stroke={WOOD.front} strokeWidth="6" />
      <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="4" fill="none" stroke={WOOD.line} strokeWidth="2.5" />
      <rect x={x - 12} y={y + h + 5} width={w + 24} height="9" rx="3" fill={WOOD.light} stroke={WOOD.line} strokeWidth="2" />
    </g>
  );
}

/** Pendant lamp hanging from the ceiling, with a very soft light cone. */
function Pendant({ x, drop = 96 }) {
  return (
    <g>
      <path d={`M${x - 14} ${drop + 12} L${x - 70} ${drop + 150} H${x + 70} L${x + 14} ${drop + 12} Z`} fill="#FFF3C4" opacity=".35" />
      <line x1={x} y1="0" x2={x} y2={drop} stroke="#2B3250" strokeWidth="2.5" />
      <path d={`M${x - 22} ${drop + 14} Q${x - 20} ${drop} ${x} ${drop} Q${x + 20} ${drop} ${x + 22} ${drop + 14} Z`} fill="#F2B45C" stroke="#2B3250" strokeWidth="2.5" strokeLinejoin="round" />
      <ellipse cx={x} cy={drop + 15} rx="8" ry="3.5" fill="#FFF3C4" />
    </g>
  );
}

/** Simple wooden "INTERNET CAFE" board on the wall. */
function CafeSign({ cx = 500, y = 104 }) {
  return (
    <g>
      <rect x={cx - 82} y={y} width="164" height="38" rx="8" fill={WOOD.front} stroke={WOOD.line} strokeWidth="2.5" />
      <rect x={cx - 75} y={y + 6} width="150" height="26" rx="5" fill="none" stroke={WOOD.light} strokeWidth="1.5" />
      <text x={cx} y={y + 25} textAnchor="middle" fontFamily="Baloo 2, Fredoka, sans-serif" fontSize="16" fontWeight="800" letterSpacing="1.5" fill="#FFF1D0">INTERNET CAFE</text>
    </g>
  );
}

/** Small "FREE WI-FI" card on the wall. */
function WifiSign({ x = 32, y = 112 }) {
  const cx = x + 24;
  return (
    <g>
      <rect x={x} y={y} width="48" height="46" rx="6" fill="#fff" stroke={WOOD.line} strokeWidth="2.5" />
      <g fill="none" stroke="#4FB3A7" strokeWidth="3" strokeLinecap="round">
        <path d={`M${cx - 13} ${y + 18} Q${cx} ${y + 7} ${cx + 13} ${y + 18}`} />
        <path d={`M${cx - 8} ${y + 23} Q${cx} ${y + 16} ${cx + 8} ${y + 23}`} />
      </g>
      <circle cx={cx} cy={y + 28} r="2.6" fill="#4FB3A7" />
      <text x={cx} y={y + 40} textAnchor="middle" fontFamily="Nunito, sans-serif" fontSize="7.5" fontWeight="800" fill={INK}>FREE WI-FI</text>
    </g>
  );
}

/** Small potted plant (drawn standing at y 382; CafeRoom scales it down onto the end of the counter). */
function FloorPlant({ x = 50 }) {
  return (
    <g>
      <ellipse cx={x} cy="382" rx="22" ry="4" fill="#5C3B26" opacity=".18" />
      <path d={`M${x} 344 Q${x - 26} 322 ${x - 22} 300 Q${x - 6} 316 ${x} 344 Z`} fill="#5FA250" />
      <path d={`M${x} 344 Q${x + 26} 320 ${x + 20} 296 Q${x + 4} 314 ${x} 344 Z`} fill="#5FA250" />
      <path d={`M${x} 344 Q${x - 6} 314 ${x + 2} 288 Q${x + 10} 316 ${x} 344 Z`} fill="#7CBF6A" />
      <path d={`M${x - 17} 342 H${x + 17} L${x + 13} 380 H${x - 13} Z`} fill="#D9825B" stroke={WOOD.line} strokeWidth="2" strokeLinejoin="round" />
      <rect x={x - 19} y="338" width="38" height="8" rx="2" fill="#E89A72" stroke={WOOD.line} strokeWidth="2" />
    </g>
  );
}

/**
 * Cozy, uncluttered Internet Cafe: warm cream wall with a wooden wainscot, wooden plank floor, two pendant lamps,
 * an "INTERNET CAFE" board, a small Wi-Fi card, a big window on the right and one small plant on the counter.
 * The long wooden counter (`deskX` / `deskTop`) and its computers (`monitors` = x of each) are the focus;
 * the left side and foreground stay open for characters, dialogue and interactive pieces.
 */
export function CafeRoom({ monitors = [], evidence = false, deskX = [290, 940], deskTop = 255 }) {
  const [dl, dr] = deskX;
  const panels = Math.max(1, Math.floor((dr - dl - 16) / 130));
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      {/* wall, ceiling trim, wainscot */}
      <rect width="960" height="382" fill="#F7ECDC" />
      <rect width="960" height="8" fill="#E9D6BA" />
      <rect y="296" width="960" height="78" fill="#E6CDA8" />
      {Array.from({ length: 16 }, (_, i) => <line key={i} x1={30 + i * 60} y1="304" x2={30 + i * 60} y2="372" stroke="#D6B98F" strokeWidth="2" />)}
      <rect y="290" width="960" height="8" rx="2" fill={WOOD.light} />
      <rect y="372" width="960" height="10" fill={WOOD.front} />

      {/* wooden floor */}
      <rect y="382" width="960" height="158" fill="#B98557" />
      {[414, 450, 490, 534].map((y, r) => (
        <g key={y} stroke="#A2714A" strokeWidth="2">
          <line x1="0" y1={y} x2="960" y2={y} />
          {Array.from({ length: 6 }, (_, c) => {
            const x = (r % 2 ? 90 : 10) + c * 180;
            return <line key={c} x1={x} y1={y - (r === 0 ? 32 : [36, 40, 44][r - 1])} x2={x} y2={y} />;
          })}
        </g>
      ))}

      <CafeWindow />
      <WifiSign />
      <CafeSign />
      <Pendant x={380} />
      <Pendant x={620} />

      {/* long wooden counter */}
      <rect x={dl + 8} y={deskTop + 10} width={dr - dl - 16} height={372 - deskTop} fill={WOOD.front} stroke={WOOD.line} strokeWidth="2.5" />
      {Array.from({ length: panels }, (_, i) => {
        const pw = (dr - dl - 16) / panels;
        return <rect key={i} x={dl + 8 + i * pw + 10} y={deskTop + 26} width={pw - 20} height={372 - deskTop - 44} rx="4" fill={WOOD.panel} />;
      })}
      <rect x={dl} y={deskTop} width={dr - dl} height="13" rx="4" fill={WOOD.top} stroke={WOOD.line} strokeWidth="2.5" />
      {monitors.map((x) => <Monitor key={x} x={x} deskTop={deskTop} />)}
      {evidence && <Evidence deskTop={deskTop} />}
      <g transform={`translate(${dr - 22} ${deskTop}) scale(.62) translate(-50 -382)`}><FloorPlant /></g>
    </svg>
  );
}

export function LocationTag() {
  return (
    <span className="absolute right-[38px] top-[22px] z-20 grid h-[34px] w-[200px] place-items-center rounded-full border-2 border-town-teal bg-white pt-0.5 font-display text-[13px] font-bold leading-none tracking-[1px] text-town-ink">
      INTERNET CAFE
    </span>
  );
}

/** Cafe dialogue box, moved right of Kuya Jun so his whole figure stays clear on the left. */
export const CAFE_DIALOGUE = 'left-[250px] w-[680px] top-[346px] h-[103px]';

/**
 * Kuya Jun standing head to toe on the cafe floor, left of the dialogue box (360px tall, about x 24–222,
 * shoes on the floor at y ≈ 477). Nothing covers his hands, legs or shoes.
 */
export function KuyaStanding({ left = 24, top = 128, mood = 'smile' }) {
  return (
    <div className="absolute motion-safe:animate-idle" style={{ left, top }}>
      <KuyaJun mood={mood} className="h-[360px]" />
    </div>
  );
}

/* ---------- 3-2: the suspicious text ---------- */

function BuzzBars({ side }) {
  const right = side === 'right';
  return (
    <span aria-hidden className={`absolute top-[148px] flex items-start gap-[7px] motion-safe:animate-flicker ${right ? 'left-[598px]' : 'left-[352px] flex-row-reverse'}`}>
      <i className={`block h-[62px] w-[11px] rounded-[3px] bg-town-coral ${right ? 'rotate-[8deg]' : '-rotate-[8deg]'}`} />
      <i className={`mt-2 block h-[46px] w-[11px] rounded-[3px] bg-town-coral ${right ? 'rotate-[8deg]' : '-rotate-[8deg]'}`} />
    </span>
  );
}

function SuspiciousPhone() {
  const [tip, setTip] = useState(false);
  useBuzz({ periodMs: 1900, durationSec: 0.42 }); // in step with animate-vibrate (1.9 s, shakes for the first 0.42 s)
  useEffect(() => {
    try { if ('vibrate' in navigator) navigator.vibrate(150); } catch { /* not allowed */ }
  }, []);
  useEffect(() => {
    if (!tip) return undefined;
    const t = setTimeout(() => setTip(false), 1800);
    return () => clearTimeout(t);
  }, [tip]);
  return (
    <>
      <BuzzBars side="left" />
      <BuzzBars side="right" />
      <div className="absolute left-[413px] top-[67px]">
        <button
          type="button"
          aria-label="Text from an unknown number. Don't tap it!"
          onClick={() => setTip(true)}
          className="relative block h-[272px] w-[168px] rounded-[24px] bg-town-ink p-[9px] shadow-[0_8px_20px_rgba(31,42,68,.25)] motion-safe:animate-vibrate focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-town-ink"
        >
          <span className="flex h-full flex-col rounded-[16px] bg-[#EEF5FC] px-3 pt-6 text-left">
            <span aria-hidden className="absolute left-1/2 top-[15px] h-1.5 w-11 -translate-x-1/2 rounded-full bg-[#3A4566]" />
            <span className="font-body text-[10px] font-bold leading-tight text-town-muted">New message ·<br />Unknown number</span>
            <span className="mt-9 rounded-lg border-2 border-vn-alert bg-white px-2.5 py-2 font-body text-[13px] font-extrabold leading-snug text-town-ink">
              Your account is suspended. <span className="text-cafe-link">Verify now.</span>
            </span>
          </span>
          <span aria-hidden className="absolute -right-3 -top-3 grid h-8 w-8 place-items-center rounded-full border-2 border-white bg-vn-alert font-display text-[18px] font-extrabold leading-none text-white">!</span>
        </button>
        {tip && (
          <span role="status" className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-3 py-1 font-body text-[13px] font-bold text-town-ink motion-safe:animate-pop">
            Don&apos;t tap it!
          </span>
        )}
      </div>
    </>
  );
}

/* ---------- 3-3: evidence hover labels (the reference shows no permanent labels) ---------- */

const EVIDENCE_SPOTS = [
  { left: 575, top: 203, w: 183, h: 52 }, // printed emails
  { left: 778, top: 175, w: 44, h: 80 },  // 'welcome gift' texts
  { left: 846, top: 175, w: 44, h: 80 },  // 'suspended' texts
];

function EvidenceHotspots() {
  return EVIDENCE.map((label, i) => {
    const s = EVIDENCE_SPOTS[i];
    return (
      <span key={label} className="group absolute" style={{ left: s.left, top: s.top, width: s.w, height: s.h }}>
        <button type="button" aria-label={`${label}, collected from your phone`} className="h-full w-full rounded-lg focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink" />
        <span aria-hidden className="pointer-events-none absolute -top-12 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-2 py-0.5 text-center font-body text-[11px] font-bold leading-tight text-town-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          {label}<br /><span className="font-semibold text-town-muted">Collected from your phone</span>
        </span>
      </span>
    );
  });
}

/* ---------- 3-4: checklist (display mode) ---------- */

const SLIDE = ['[animation-delay:0ms]', '[animation-delay:150ms]', '[animation-delay:300ms]', '[animation-delay:450ms]', '[animation-delay:600ms]'];

function ChecklistDisplay() {
  return (
    <div className="absolute left-[600px] top-[81px] h-[252px] w-[312px] rounded-[14px] border-[3px] border-town-teal bg-vn-box px-5 pt-3 shadow-[0_6px_14px_rgba(31,42,68,.15)]">
      <h3 className="text-center font-display text-[17px] font-bold text-town-ink">Red-Flag Checklist</h3>
      <ul className="mt-3 space-y-[13px]">
        {CHECKLIST_DISPLAY.map((row, i) => (
          <li key={row.label} className={`group relative motion-safe:animate-slidein ${SLIDE[i]}`}>
            <span tabIndex={0} className="flex items-center gap-2.5 rounded-md py-0.5 font-body text-[14px] font-extrabold text-town-ink outline-none focus-visible:ring-[3px] focus-visible:ring-town-ink">
              <Icon.flag className={`h-[18px] w-[18px] origin-bottom-left motion-safe:animate-wiggle ${SLIDE[i]}`} />
              {row.label}
            </span>
            <span role="tooltip" className="pointer-events-none absolute -left-2 bottom-full z-10 w-[270px] rounded-lg border-2 border-town-ink bg-white px-2 py-1 font-body text-[11px] font-bold text-town-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              {row.example}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Sequence ---------- */

/** 3-2 → 3-4: the text at home, meeting Kuya Jun, and his red-flag checklist. */
export default function CafeStory({ onDone }) {
  const [i, setI] = useState(0);
  const beat = STORY[i];
  const typer = useTypewriter(beat.text);
  const atCafe = beat.scene !== 'home';

  const next = useCallback(() => {
    if (!typer.done) return typer.skip();
    if (i === STORY.length - 1) return onDone();
    setI(i + 1);
  }, [typer, i, onDone]);
  useAdvanceKeys(next);

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label={atCafe ? 'Internet Cafe' : 'Your home'}>
      <div key={atCafe ? 'bg-cafe' : 'bg-home'} className="absolute inset-0 motion-safe:animate-fade">
        {atCafe ? (
          <CafeRoom monitors={[300, 440]} evidence={beat.scene === 'cafe-meet'} />
        ) : (
          <Room wall="#F8E6C8" homeDetails clockX={627} />
        )}
      </div>

      <div key={`fg-${beat.scene}`} className="absolute inset-0 motion-safe:animate-fade">
        {beat.scene === 'home' && (
          <>
            <div className="absolute left-[125px] top-[24px] motion-safe:animate-idle"><AteBea mood="worried" className="h-[324px]" /></div>
            <SuspiciousPhone />
          </>
        )}
        {atCafe && <KuyaStanding mood={beat.scene === 'cafe-list' ? 'serious' : 'happy'} />}
        {beat.scene === 'cafe-meet' && <EvidenceHotspots />}
        {beat.scene === 'cafe-list' && <ChecklistDisplay />}
      </div>

      <Banner>{beat.banner}</Banner>
      {atCafe && <LocationTag />}
      <Dialogue speaker={beat.speaker} text={beat.text} typer={typer} place={atCafe ? CAFE_DIALOGUE : null} />
      <div className={`pointer-events-none absolute inset-0 ${atCafe ? 'translate-x-[125px]' : ''}`}>
        <ProgressDots total={STORY.length} current={i} />
      </div>
      <NextButton onClick={next} />
    </section>
  );
}
