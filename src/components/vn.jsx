import { useEffect, useState } from 'react';

/* Shared visual-novel chrome. Positions are in px on the app's fixed 960x540 stage
   (which <Stage> scales to fit), matching the % layout in the scene spec. */

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Types `text` out one character at a time. Returns what to show and a skip() to reveal it all. */
export function useTypewriter(text, msPerChar = 25) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) { setCount(text.length); return undefined; }
    setCount(0);
    const id = setInterval(() => {
      setCount((c) => {
        if (c >= text.length) { clearInterval(id); return c; }
        return c + 1;
      });
    }, msPerChar);
    return () => clearInterval(id);
  }, [text, msPerChar]);
  return { shown: text.slice(0, count), rest: text.slice(count), done: count >= text.length, skip: () => setCount(text.length) };
}

/** Orange title pill, top-center (38% x 8% of the stage, top 4%). */
export function Banner({ children }) {
  return (
    <div className="absolute left-1/2 top-[22px] z-20 grid h-[43px] w-[365px] -translate-x-1/2 place-items-center rounded-full bg-vn-banner px-5 font-display text-[17px] font-bold leading-none text-town-ink shadow-[0_4px_0_rgba(0,0,0,.10)]">
      <span className="truncate pt-0.5">{children}</span>
    </div>
  );
}

/**
 * Dialogue box with a speaker tab. Text types in; clicking the box finishes it.
 * The visible text is aria-hidden and the full line sits in a polite live region,
 * so screen readers get each line once and complete. `low` drops it below full-body characters' feet (top 70%).
 * `place` (optional) replaces the default position and size classes, e.g. to sit beside a tall prop.
 */
export function Dialogue({ speaker, text, typer, low = false, place = null }) {
  return (
    <div
      onClick={typer.skip}
      className={`absolute z-20 ${place || `left-[125px] w-[710px] ${low ? 'top-[378px] h-[97px]' : 'top-[346px] h-[103px]'}`} cursor-default rounded-[18px] border border-vn-box-line bg-vn-box shadow-[0_6px_14px_rgba(31,42,68,.15)]`}
    >
      {speaker && (
        <span className="absolute -top-[13px] left-6 h-[26px] rounded-lg bg-town-teal px-3.5 font-display text-[14px] font-bold leading-[28px] text-white">
          {speaker}
        </span>
      )}
      <p aria-hidden className="px-[29px] pt-[24px] font-body text-[19px] font-bold leading-[1.4] text-town-ink">
        {typer.shown}
        <span className="invisible">{typer.rest}</span>
      </p>
      <p className="sr-only" aria-live="polite">{speaker ? `${speaker}: ${text}` : text}</p>
    </div>
  );
}

/** One dot per beat, just under the dialogue box. */
export function ProgressDots({ total, current }) {
  return (
    <ol className="absolute left-[125px] top-[488px] z-20 flex gap-[7px]" aria-label={`Part ${current + 1} of ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <li
          key={i}
          aria-hidden
          className={`h-[9px] w-[9px] rounded-full border-[1.5px] border-town-ink transition-colors duration-200 ${i === current ? 'bg-town-ink' : 'bg-white'}`}
        />
      ))}
    </ol>
  );
}

/** Orange "Next" pill, bottom-right. */
export function NextButton({ onClick, label = 'Next' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute right-[55px] top-[478px] z-20 h-[38px] w-[120px] touch-manipulation select-none rounded-full bg-vn-btn pt-0.5 font-display text-[18px] font-extrabold leading-none text-town-ink shadow-[0_4px_0_#C9822B] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[0_1px_0_#C9822B] active:duration-75 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-town-ink motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      {label}
    </button>
  );
}

/** Enter / Space / ArrowRight advance the scene (Enter/Space on a focused button keep their native click). */
export function useAdvanceKeys(onAdvance) {
  useEffect(() => {
    function onKey(e) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
      const onControl = e.target.closest?.('button, a, input, textarea, select, [role="button"]');
      if (e.key === 'ArrowRight' || ((e.key === 'Enter' || e.key === ' ') && !onControl)) {
        e.preventDefault();
        onAdvance();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onAdvance]);
}
