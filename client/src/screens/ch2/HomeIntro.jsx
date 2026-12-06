import { useCallback, useState } from 'react';
import { CHAPTER2_TITLE, ENVELOPES, HOME_BEATS } from '../../data/chapter2.js';
import { AteBea } from '../../components/Characters.jsx';
import { Banner, Dialogue, NextButton, ProgressDots, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';
import { Room } from '../Prologue.jsx';

const MOODS = ['happy', 'serious', 'worried', 'smile']; // one per HOME_BEATS line
const STAGGER = ['[animation-delay:0ms]', '[animation-delay:120ms]', '[animation-delay:240ms]', '[animation-delay:360ms]'];

export function EnvelopeGlyph({ className = 'h-4 w-5' }) {
  return (
    <svg viewBox="0 0 20 14" className={className} aria-hidden>
      <rect x="1" y="1" width="18" height="12" rx="2" fill="#fff" stroke="#1F2A44" strokeWidth="1.6" />
      <path d="M1.8 2l8.2 6 8.2-6" fill="none" stroke="#1F2A44" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** The four envelopes; chips pop in once the last line has finished typing. */
function EnvelopePanel({ show }) {
  return (
    <div className="absolute left-[662px] top-[92px] w-[280px] rounded-[14px] border-[3px] border-town-teal bg-vn-box px-3.5 pb-3.5 pt-2.5 shadow-[0_6px_14px_rgba(31,42,68,.15)]">
      <h3 className="text-center font-body text-[15px] font-bold text-town-ink">Your four envelopes</h3>
      <ul className="mt-2 grid grid-cols-2 gap-2.5">
        {ENVELOPES.map((e, i) => (
          <li key={e.id} className={`group relative ${show ? `motion-safe:animate-pop ${STAGGER[i]}` : 'invisible'}`}>
            <button
              type="button"
              tabIndex={show ? 0 : -1}
              aria-label={`${e.label}: ${e.tip}`}
              className={`flex h-[58px] w-full flex-col items-center justify-center gap-1 rounded-xl border-2 ${e.tint} ${e.edge} transition-transform duration-150 hover:-translate-y-1 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink motion-reduce:transition-none`}
            >
              <span className={`grid h-6 w-8 place-items-center rounded-md ${e.fill}`}><EnvelopeGlyph /></span>
              <span className="font-display text-[14px] font-bold leading-none text-town-ink">{e.label}</span>
            </button>
            <span aria-hidden className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-2 py-0.5 font-body text-[11px] font-bold text-town-ink opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              {e.tip}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 2-2: Ate Bea introduces the four envelopes. */
export default function HomeIntro({ wallet, onDone }) {
  const [i, setI] = useState(0);
  const text = HOME_BEATS[i].replace('{wallet}', wallet);
  const typer = useTypewriter(text);
  const lastBeat = i === HOME_BEATS.length - 1;

  const next = useCallback(() => {
    if (!typer.done) return typer.skip();
    if (lastBeat) return onDone();
    setI(i + 1);
  }, [typer, lastBeat, i, onDone]);
  useAdvanceKeys(next);

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Chapter 2, your home">
      <Room wall="#F8E6C8" homeDetails />
      <div className="absolute left-[288px] top-[86px] motion-safe:animate-idle"><AteBea mood={MOODS[i]} className="h-[290px]" /></div>
      {lastBeat && <EnvelopePanel show={typer.done} />}
      <Banner>{CHAPTER2_TITLE}</Banner>
      <Dialogue speaker="Ate Bea" text={text} typer={typer} />
      <ProgressDots total={HOME_BEATS.length} current={i} />
      <NextButton onClick={next} />
    </section>
  );
}
