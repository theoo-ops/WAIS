import { useCallback, useEffect, useState } from 'react';
import { CHECKLIST_DISPLAY, EVIDENCE, STORY } from '../../data/chapter3.js';
import { AteBea, KuyaJun } from '../../components/Characters.jsx';
import { Icon } from '../../components/town.jsx';
import { Banner, Dialogue, NextButton, ProgressDots, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';
import { Room } from '../Prologue.jsx';

const INK = '#1F2A44';

/* ---------- Internet Cafe room (positions follow the Chapter 3 reference) ---------- */

/** Monitor sitting on the desk: navy bezel, light-blue screen with abstract content. */
function Monitor({ x, w = 122, deskTop }) {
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

/**
 * Light-blue wall to y≈70%, pale baseboard, tiled grey-blue floor, wooden desk.
 * `deskX` / `deskTop` place the desk; `monitors` = x of each monitor.
 */
export function CafeRoom({ monitors = [], evidence = false, deskX = [290, 940], deskTop = 255 }) {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="960" height="378" fill="#C6D8EC" />
      <rect y="372" width="960" height="10" fill="#E6EDF6" />
      <rect y="382" width="960" height="158" fill="#98A6C2" />
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={36 + i * 74} y1="382" x2={36 + i * 74} y2="540" stroke="#8793B0" strokeWidth="2" />)}
      {/* desk */}
      <rect x={deskX[0] + 6} y={deskTop + 10} width={deskX[1] - deskX[0] - 12} height="76" fill="#8A5A3C" />
      <rect x={deskX[0]} y={deskTop} width={deskX[1] - deskX[0]} height="12" rx="3" fill="#A8704A" />
      {monitors.map((x) => <Monitor key={x} x={x} deskTop={deskTop} />)}
      {evidence && <Evidence deskTop={deskTop} />}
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

/**
 * Kuya Jun standing in the cafe (scale 0.5: head ≈120px). His neck ends ~186px below `top`,
 * well above the dialogue box (y 346), which only covers his legs.
 */
export function KuyaStanding({ left = 85, top = 44, mood = 'smile' }) {
  return (
    <div className="absolute motion-safe:animate-idle" style={{ left, top }}>
      <KuyaJun mood={mood} className="h-[395px]" />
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
          <CafeRoom monitors={beat.scene === 'cafe-meet' ? [290, 422] : [298, 432]} evidence={beat.scene === 'cafe-meet'} />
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
      <Dialogue speaker={beat.speaker} text={beat.text} typer={typer} />
      <ProgressDots total={STORY.length} current={i} />
      <NextButton onClick={next} />
    </section>
  );
}
