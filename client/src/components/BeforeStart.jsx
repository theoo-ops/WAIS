import { useEffect, useRef, useState } from 'react';

/* Colors sampled from the "Before you start" reference. */
const C = { border: '#00B89E', title: '#142646', star: '#FEA53A', starOff: '#D8DADC', btn: '#FEA94D', veil: 'rgba(232,232,232,.62)' };

/** A rounded five-point star (the rounding comes from a round stroke join in the same colour). */
function Star({ on }) {
  const fill = on ? C.star : C.starOff;
  return (
    <svg viewBox="0 0 60 58" className="h-[56px] w-[58px] shrink-0" aria-hidden>
      <path
        d="M30 5 L37.6 20.6 L54.6 23 L42.3 35 L45.2 52 L30 44 L14.8 52 L17.7 35 L5.4 23 L22.4 20.6 Z"
        fill={fill} stroke={fill} strokeWidth="7" strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * "Before you start": the star guide shown over a mini-game before it begins. The game renders underneath (veiled and
 * blocked) and only starts once the player presses "Got it". `rules` = [{ stars: 3, label: '0 mistakes' }, ...], each
 * game's own real scoring, so the guide never promises something the scoring doesn't do. `note` (optional) explains
 * what counts as a mistake. `children(ready)`: render the game; timed games hold their clock while `ready` is false.
 */
export default function BeforeStart({ rules, note = null, children }) {
  const [ready, setReady] = useState(false);
  const button = useRef(null);
  useEffect(() => { if (!ready) button.current?.focus(); }, [ready]);
  return (
    <>
      {children(ready)}
      {!ready && (
        <div className="absolute inset-0 z-50 grid place-items-center" style={{ background: C.veil }}>
          <div
            role="dialog" aria-modal="true" aria-labelledby="before-start-title"
            className="flex min-w-[516px] flex-col items-center rounded-[26px] border-[6.5px] bg-white px-10 pb-[26px] pt-[24px] motion-safe:animate-pop"
            style={{ borderColor: C.border }}
          >
            <h2 id="before-start-title" className="font-body text-[33px] font-extrabold leading-tight" style={{ color: C.title }}>Before you start</h2>
            <ul className="mt-[14px] flex flex-col gap-[18px]" aria-label="How stars are earned">
              {rules.map(({ stars, label }) => (
                <li key={label} className="flex items-center">
                  <span className="flex gap-[23px]" role="img" aria-label={`${stars} star${stars === 1 ? '' : 's'}`}>
                    {[1, 2, 3].map((n) => <Star key={n} on={n <= stars} />)}
                  </span>
                  <span className="ml-[16px] whitespace-nowrap font-body text-[22px] font-bold" style={{ color: C.title }}>{label}</span>
                </li>
              ))}
            </ul>
            {note && <p className="mt-[14px] max-w-[440px] text-center font-body text-[13px] font-bold leading-snug text-town-muted">{note}</p>}
            <button
              ref={button}
              type="button"
              onClick={() => setReady(true)}
              className="mt-[22px] h-[48px] w-[169px] touch-manipulation select-none rounded-full font-body text-[23px] font-extrabold transition-[transform,box-shadow] duration-150 ease-out active:translate-y-[2px] active:duration-75 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] motion-reduce:transition-none"
              style={{ background: C.btn, color: C.title, outlineColor: C.title }}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
