import { useCallback, useEffect, useState } from 'react';
import { TRACE_LINE } from '../../data/chapter3.js';
import { Banner, Dialogue, NextButton, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';
import { CAFE_DIALOGUE, CafeRoom, KuyaStanding, LocationTag } from './CafeStory.jsx';

const TAGS = [
  { label: "'Welcome gift' text", y: 52 },
  { label: "'Account suspended' SMS", y: 100 },
  { label: 'Fake email', y: 148 },
];
const LINE_DELAYS = ['[animation-delay:200ms]', '[animation-delay:600ms]', '[animation-delay:1000ms]'];

/** The trace screen: three dashed lines draw from the evidence to one sender name. */
function TraceMonitor() {
  const [tip, setTip] = useState(false);
  useEffect(() => {
    if (!tip) return undefined;
    const t = setTimeout(() => setTip(false), 2000);
    return () => clearTimeout(t);
  }, [tip]);

  return (
    <div className="absolute left-[437px] top-[72px]">
      <div className="h-[236px] w-[465px] rounded-[14px] bg-cafe-bezel p-[10px] shadow-[0_8px_20px_rgba(31,42,68,.25)]">
        <div className="relative h-full rounded-[8px] bg-cafe-dark">
          <p className="absolute left-5 top-3.5 font-display text-[16px] font-bold tracking-wide text-[#8FD0EE]">TRACE: who sent these?</p>
          {TAGS.map((t) => (
            <span key={t.label} className="absolute flex left-5 h-[30px] w-[170px] items-center whitespace-nowrap rounded-md bg-white px-2.5 font-body text-[12px] font-extrabold text-town-ink" style={{ top: t.y }}>
              {t.label}
            </span>
          ))}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 445 216" aria-hidden>
            <defs>
              {TAGS.map((t, i) => (
                <mask key={i} id={`trace-${i}`} maskUnits="userSpaceOnUse">
                  <path d={`M190 ${t.y + 15} C 240 ${t.y + 15}, 236 115, 288 115`} fill="none" stroke="#fff" strokeWidth="8" pathLength="1" strokeDasharray="1" className={`motion-safe:animate-draw ${LINE_DELAYS[i]}`} />
                </mask>
              ))}
            </defs>
            {TAGS.map((t, i) => (
              <path key={i} d={`M190 ${t.y + 15} C 240 ${t.y + 15}, 236 115, 288 115`} fill="none" stroke="#8FD0EE" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" mask={`url(#trace-${i})`} />
            ))}
          </svg>
          <button
            type="button"
            onClick={() => setTip(true)}
            aria-label="Sender name: Mr. Phish"
            className="absolute left-[288px] top-[74px] flex h-[82px] w-[138px] flex-col items-center justify-center rounded-xl border-2 border-white bg-cafe-phish text-white shadow-[0_0_18px_4px_rgba(217,59,74,.55)] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#8FD0EE] motion-safe:animate-reveal motion-safe:[animation-delay:1300ms]"
          >
            <span className="font-body text-[11px] font-bold opacity-90">Sender name</span>
            <span className="font-display text-[24px] font-extrabold leading-tight">Mr. Phish</span>
          </button>
          {tip && (
            <span role="status" className="absolute -bottom-9 right-0 z-10 whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-3 py-1 font-body text-[12px] font-bold text-town-ink motion-safe:animate-pop">
              Scammers reuse names. Watch for him!
            </span>
          )}
        </div>
      </div>
      <div className="mx-auto h-[10px] w-[24px] bg-cafe-bezel" />
    </div>
  );
}

/** 3-8: Kuya Jun traces every fake message to Mr. Phish. */
export default function Trace({ onDone }) {
  const typer = useTypewriter(TRACE_LINE);
  const next = useCallback(() => (typer.done ? onDone() : typer.skip()), [typer, onDone]);
  useAdvanceKeys(next);
  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Internet Cafe, tracing the sender">
      <CafeRoom deskX={[420, 940]} deskTop={318} />
      <KuyaStanding mood="serious" />
      <TraceMonitor />
      <Banner>Chapter 3: Internet Cafe</Banner>
      <LocationTag />
      <Dialogue speaker="Kuya Jun" text={TRACE_LINE} typer={typer} place={CAFE_DIALOGUE} />
      <NextButton onClick={next} />
    </section>
  );
}
