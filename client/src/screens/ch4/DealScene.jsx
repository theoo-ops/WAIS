import { useCallback, useEffect, useState } from 'react';
import { useSound } from '../../audio/SoundContext.jsx';
import { DEAL_AD, DEAL_DECOYS, DEAL_END, DEAL_FLAGS, DEAL_LINES, DEAL_PAGE, DEAL_TIMER, FACE, ROOM_TITLE } from '../../data/chapter4.js';
import { AteBea, Avatar } from '../../components/Characters.jsx';
import { Icon, Pill, useScreenFocus } from '../../components/town.jsx';
import { Banner, Dialogue, NextButton, ProgressDots, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';
import { Room } from '../Prologue.jsx';

/* Chapter 4-2 "The Deal", back in the player's room: exactly the Chapter 2 "Your Home" room, unchanged.
   Beats: 0 temptation · 1 sale page + choice · 2 Ate Bea steps in · 3 spot the red flags · 4 recap ·
   5 the player's decision · 6 hand-off, then the end card. Room views put the player in the centre;
   phone views put Ate Bea at ~13%, the player at ~34% and the phone at ~63%. */

const BEATS = 7;
const FLAG_KEYS = Object.keys(DEAL_FLAGS);
const PHONE_VIEW = (b) => b >= 1 && b <= 3;

const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

/* ---------- Ad card (Beat 1 and the recap) ---------- */

function AdCard({ onOpen, stamp = false }) {
  const body = (
    <>
      <span className="rounded-full bg-vn-alert px-3 py-0.5 font-display text-[13px] font-extrabold tracking-wide text-white">{DEAL_AD.tag}</span>
      <div className="mt-2 flex items-center gap-3">
        <span className="grid h-[58px] w-[40px] place-items-center rounded-[9px] bg-town-ink p-[4px]">
          <span className="h-full w-full rounded-[6px] bg-[#7CC6B8]" />
        </span>
        <span className="flex flex-col items-start leading-none">
          <span className="font-display text-[30px] font-extrabold text-vn-alert">{DEAL_AD.price}</span>
          <span className="mt-1 font-body text-[14px] font-extrabold text-town-muted line-through">{DEAL_AD.was}</span>
        </span>
      </div>
      <span className="mt-2.5 w-full rounded-lg bg-town-gold py-1 font-body text-[13px] font-extrabold text-town-ink">{DEAL_AD.urgency}</span>
      {stamp && (
        <span aria-hidden className="deal-stamp pointer-events-none absolute left-[34px] top-[52px] rounded-md border-[4px] border-vn-alert bg-white/80 px-2.5 py-0.5 font-display text-[22px] font-extrabold tracking-wider text-vn-alert">
          4 RED FLAGS
        </span>
      )}
    </>
  );
  const box = 'relative flex w-[232px] flex-col items-center rounded-[18px] border-[3px] border-vn-alert bg-white px-4 pb-3.5 pt-3 text-center shadow-[0_8px_18px_rgba(31,42,68,.18)]';
  return (
    <div className="absolute left-[754px] top-[86px] flex origin-top-left scale-[.82] flex-col items-center motion-safe:animate-fade">
      {onOpen ? (
        <button type="button" onClick={onOpen} aria-label="Open the MEGA SALE ad" className={`${box} deal-pulse touch-manipulation focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-town-ink`}>
          {body}
        </button>
      ) : (
        <div className={box} role="img" aria-label={`MEGA SALE ad${stamp ? ', stamped 4 red flags' : ''}`}>{body}</div>
      )}
      {onOpen && <span className="mt-2 rounded-full bg-white/90 px-3 py-0.5 font-body text-[12px] font-extrabold text-town-ink shadow-btn">Tap to open</span>}
    </div>
  );
}

/* ---------- Sale page on the big phone (Beats 2–4) ---------- */

function Hot({ id, label, play, found, hint, shake, onTap, className = '', children }) {
  const n = found.indexOf(id) + 1;
  const ring = n ? 'outline outline-[3px] outline-offset-1 outline-vn-alert' : hint === id ? 'deal-hint' : '';
  if (!play) return <div className={`relative rounded-lg ${className}`}>{children}</div>;
  return (
    <button
      key={shake?.id === id ? `${id}-${shake.n}` : id}
      type="button"
      data-own-sound
      onClick={() => onTap(id)}
      aria-label={`${label}${n ? ', red flag found' : ''}`}
      className={`relative block w-full touch-manipulation rounded-lg text-left transition-colors hover:bg-town-mint/60 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-town-ink ${ring} ${shake?.id === id ? 'motion-safe:animate-shake' : ''} ${className}`}
    >
      {children}
      {n > 0 && (
        <span aria-hidden className="absolute -right-2 -top-2 grid h-[20px] w-[20px] place-items-center rounded-full bg-vn-alert font-display text-[12px] font-extrabold leading-none text-white shadow-btn">{n}</span>
      )}
    </button>
  );
}

function SalePage({ play, found, hint, shake, onTap, secs }) {
  const h = { play, found, hint, shake, onTap };
  // a real handset shape: 214 x 444 (about 1 : 2.1), even bezel, side keys, camera notch, home bar
  return (
    <div className="deal-bounce absolute left-[654px] top-[70px] z-10 h-[444px] w-[214px]">
      <span aria-hidden className="absolute -right-[3px] top-[96px] h-[46px] w-[4px] rounded-r-sm bg-[#3A4566]" />
      <span aria-hidden className="absolute -left-[3px] top-[84px] h-[30px] w-[4px] rounded-l-sm bg-[#3A4566]" />
      <span aria-hidden className="absolute -left-[3px] top-[122px] h-[30px] w-[4px] rounded-l-sm bg-[#3A4566]" />
      <div className="relative h-full w-full rounded-[32px] bg-town-ink p-[8px] shadow-[0_12px_26px_rgba(31,42,68,.3)] ring-1 ring-inset ring-[#3A4566]">
        <div className="relative flex h-full flex-col gap-[5px] overflow-hidden rounded-[25px] bg-white px-2 pt-[24px]">
          <span aria-hidden className="absolute left-1/2 top-[7px] flex h-[12px] w-[58px] -translate-x-1/2 items-center justify-end rounded-full bg-town-ink pr-2">
            <span className="h-[5px] w-[5px] rounded-full bg-[#3A4566]" />
          </span>
          <Hot id="url" label={`Website link: ${DEAL_PAGE.url}`} {...h} className="flex h-[26px] items-center gap-1 bg-[#F1F3F7] px-1.5">
            <Icon.alert className="h-[14px] w-[14px] shrink-0 text-vn-alert" />
            <span className="truncate font-mono text-[10.5px] font-bold text-town-ink">{DEAL_PAGE.url}</span>
          </Hot>
          <div className="flex h-[22px] items-center justify-between px-1">
            <span className="whitespace-nowrap font-display text-[12.5px] font-extrabold text-town-ink">{DEAL_PAGE.shop}</span>
            <span className="whitespace-nowrap rounded bg-vn-alert px-1 font-body text-[8.5px] font-extrabold leading-[15px] text-white">MEGA SALE</span>
          </div>
          <Hot id="photo" label="Product photo" {...h} className="h-[118px] overflow-hidden">
            <svg viewBox="0 0 182 118" className="h-full w-full rounded-lg" aria-hidden>
              <rect width="182" height="118" rx="8" fill="#DDF3EF" />
              <ellipse cx="91" cy="106" rx="34" ry="5" fill="#1F2A44" opacity=".1" />
              <rect x="70" y="12" width="42" height="90" rx="8" fill="#1F2A44" />
              <rect x="74.5" y="17" width="33" height="80" rx="5" fill="#7CC6B8" />
              <rect x="85" y="20" width="12" height="3" rx="1.5" fill="#1F2A44" />
              <circle cx="146" cy="28" r="4" fill="#fff" /><circle cx="34" cy="86" r="3" fill="#fff" /><circle cx="40" cy="30" r="2" fill="#fff" />
            </svg>
          </Hot>
          <Hot id="name" label={`Product name: ${DEAL_PAGE.product}`} {...h} className="flex h-[38px] items-center px-1.5">
            <span className="font-body text-[12px] font-extrabold leading-snug text-town-ink">{DEAL_PAGE.product}</span>
          </Hot>
          <Hot id="price" label={`Price ${DEAL_PAGE.price}, was ${DEAL_PAGE.was}, ${DEAL_PAGE.off}`} {...h} className="flex h-[34px] items-center gap-1.5 px-1.5">
            <span className="font-display text-[23px] font-extrabold leading-none text-vn-alert">{DEAL_PAGE.price}</span>
            <span className="font-body text-[11px] font-extrabold text-town-muted line-through">{DEAL_PAGE.was}</span>
            <span className="ml-auto rounded-md bg-vn-alert px-1 py-0.5 font-display text-[11.5px] font-extrabold leading-none text-white">{DEAL_PAGE.off}</span>
          </Hot>
          <Hot id="urgency" label={`${DEAL_PAGE.stock} Ends in ${clock(secs)}`} {...h} className="flex h-[30px] items-center justify-between bg-town-gold px-2">
            <span className="font-body text-[11.5px] font-extrabold text-town-ink">{DEAL_PAGE.stock}</span>
            <span className="font-body text-[11.5px] font-extrabold tabular-nums text-town-ink">Ends in {clock(secs)}</span>
          </Hot>
          <Hot id="payment" label={DEAL_PAGE.payment} {...h} className="flex h-[38px] items-center gap-1.5 px-1.5">
            <Icon.bankb className="h-[16px] w-[16px] shrink-0 text-town-ink" />
            <span className="font-body text-[11px] font-extrabold leading-tight text-town-ink">{DEAL_PAGE.payment}</span>
          </Hot>
          <Hot id="pay" label="Pay now button" {...h} className="grid h-[36px] place-items-center !bg-vn-alert">
            <span className="font-display text-[15px] font-extrabold tracking-wide text-white">PAY NOW</span>
          </Hot>
          <span aria-hidden className="absolute bottom-[6px] left-1/2 h-[4px] w-[64px] -translate-x-1/2 rounded-full bg-town-ink/70" />
        </div>
      </div>
    </div>
  );
}

/* ---------- Small controls ---------- */

const pillBase = 'h-[40px] touch-manipulation select-none rounded-full px-5 pt-0.5 font-display text-[16px] font-extrabold leading-none text-town-ink transition-[transform,box-shadow] duration-150 ease-out focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-town-ink motion-reduce:transition-none';

function Choice({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${pillBase} px-4 text-[15px] bg-vn-btn shadow-[0_4px_0_#C9822B] hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[0_1px_0_#C9822B]`}
    >
      {children}
    </button>
  );
}

/* ---------- End card ---------- */

function EndCard({ onReplay, onContinue }) {
  const heading = useScreenFocus();
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-town-ink/50 motion-safe:animate-fade">
      <div role="dialog" aria-modal="true" aria-labelledby="deal-end-title" className="flex w-[540px] flex-col items-center rounded-[24px] border-[4px] border-town-teal bg-white px-7 pb-5 pt-4 text-center shadow-card motion-safe:animate-card">
        <h2 id="deal-end-title" ref={heading} tabIndex={-1} className="font-display text-[28px] font-extrabold leading-tight text-town-ink outline-none">{DEAL_END.title}</h2>
        <p className="font-body text-[14px] font-bold text-town-muted">{DEAL_END.subtitle}</p>
        <ul className="mt-3 grid w-full grid-cols-2 gap-2.5">
          {DEAL_END.chips.map(({ icon, title, text }) => {
            const I = Icon[icon];
            return (
              <li key={title} className="flex items-center gap-2.5 rounded-xl border-2 border-[#F2B8BA] bg-[#FDE8E9] px-3 py-2 text-left">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-vn-alert"><I className="h-5 w-5" /></span>
                <span className="flex flex-col leading-tight">
                  <span className="font-display text-[15px] font-extrabold text-[#B3262B]">{title}</span>
                  <span className="font-body text-[12px] font-bold text-town-ink">{text}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 rounded-xl bg-town-mint px-3 py-1.5 font-body text-[12.5px] font-bold leading-snug text-town-ink">{DEAL_END.next}</p>
        <div className="mt-4 flex gap-4">
          <Pill tone="teal" className="h-[44px] min-w-[140px] text-[17px] font-extrabold" onClick={onReplay}>
            <Icon.restart className="h-[0.9em] w-[0.9em]" /> Replay
          </Pill>
          <Pill tone="orange" className="h-[44px] min-w-[160px] text-[17px] font-extrabold" onClick={onContinue}>
            Continue <Icon.play className="h-[0.9em] w-[0.9em]" />
          </Pill>
        </div>
      </div>
    </div>
  );
}

/* ---------- Scene ---------- */

export default function DealScene({ player, name = 'Player', onDone }) {
  const kind = player === 'girl' ? 'girl' : 'boy';
  const [beat, setBeat] = useState(0);
  const [choice, setChoice] = useState(null); // 'A' | 'B'
  const [found, setFound] = useState([]);
  const playSound = useSound(); // (`play` already means "the page is live" here)
  const [msg, setMsg] = useState(DEAL_LINES.spotIntro);
  const [hint, setHint] = useState(null);
  const [shake, setShake] = useState(null);
  const [face, setFace] = useState(FACE.thinking);
  const [end, setEnd] = useState(false);
  const [secs, setSecs] = useState(DEAL_TIMER - 1);

  // the sale's countdown: ticks while the page is open and quietly restarts at 05:00
  const pageOpen = PHONE_VIEW(beat);
  useEffect(() => {
    if (!pageOpen) return undefined;
    const id = setInterval(() => setSecs((s) => (s <= 0 ? DEAL_TIMER : s - 1)), 1000);
    return () => clearInterval(id);
  }, [pageOpen]);

  const allFound = found.length === FLAG_KEYS.length;
  const script = [
    { speaker: name, text: DEAL_LINES.temptation, you: FACE.excited },
    { speaker: name, text: DEAL_LINES.salePage, you: FACE.thinking },
    { speaker: 'Ate Bea', text: choice === 'A' ? DEAL_LINES.stepInA : DEAL_LINES.stepInB, you: choice === 'A' ? FACE.surprised : FACE.happy, bea: choice === 'A' ? 'surprised' : 'happy', pose: 'wave' },
    { speaker: 'Ate Bea', text: msg, you: face, bea: allFound ? 'happy' : 'smile' },
    { speaker: 'Ate Bea', text: DEAL_LINES.recap, you: FACE.happy, bea: 'happy' },
    { speaker: name, text: DEAL_LINES.decision, you: FACE.determined, bea: 'smile' },
    { speaker: 'Ate Bea', text: DEAL_LINES.handoff, you: FACE.happy, bea: 'happy', pose: 'wave' },
  ][beat];
  const typer = useTypewriter(script.text);

  const next = useCallback(() => {
    if (end) return;
    if (!typer.done) return typer.skip();
    if (beat === 1) return; // the choice buttons move on from here
    if (beat === 3 && !allFound) return;
    if (beat === BEATS - 1) return setEnd(true);
    setBeat(beat + 1);
  }, [end, typer, beat, allFound]);
  useAdvanceKeys(next);

  function choose(c) {
    setChoice(c);
    setBeat(2);
  }

  function tap(id) {
    if (DEAL_DECOYS[id]) {
      setShake((s) => ({ id, n: (s?.n || 0) + 1 }));
      setMsg(DEAL_DECOYS[id].text);
      playSound('bad');
      return;
    }
    if (found.includes(id)) { setMsg(DEAL_FLAGS[id].text); return; }
    const nextFound = [...found, id];
    setFound(nextFound);
    playSound('good');
    if (hint === id) setHint(null);
    setFace(nextFound.length % 2 ? FACE.surprised : FACE.worried);
    setMsg(nextFound.length === FLAG_KEYS.length ? `${DEAL_FLAGS[id].text} ${DEAL_LINES.allFound}` : DEAL_FLAGS[id].text);
  }

  function showHint() {
    const k = FLAG_KEYS.find((f) => !found.includes(f));
    if (!k) return;
    setHint(k);
    setMsg(`Hint: take a closer look at ${DEAL_FLAGS[k].area}.`);
  }

  function replay() {
    setBeat(0); setChoice(null); setFound([]); setMsg(DEAL_LINES.spotIntro); setHint(null);
    setShake(null); setFace(FACE.thinking); setSecs(DEAL_TIMER - 1); setEnd(false);
  }

  const phone = PHONE_VIEW(beat);
  const showBea = beat >= 2;
  // positions: room view = player centred; phone view = player ~34%, Ate Bea ~13%
  const you = phone ? { left: 190, top: 96 } : { left: beat >= 4 ? 340 : 328, top: 70 };
  const bea = phone ? { left: 30, top: 86 } : { left: 146, top: 66 };

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Chapter 4, the deal">
      <Room wall="#F8E6C8" homeDetails />

      {showBea && (
        <div key={phone ? 'bea-phone' : 'bea-room'} className={`pointer-events-none absolute ${beat === 2 ? 'deal-slide' : 'motion-safe:animate-fade'}`} style={{ left: bea.left, top: bea.top }}>
          <div className="motion-safe:animate-idle">
            <AteBea mood={script.bea} pose={script.pose || 'clasp'} className={phone ? 'h-[280px]' : 'h-[300px]'} />
          </div>
        </div>
      )}

      <div key={phone ? 'you-phone' : 'you-room'} className="pointer-events-none absolute motion-safe:animate-fade" style={{ left: you.left, top: you.top }}>
        <div className="motion-safe:animate-idle motion-safe:[animation-delay:300ms]">
          <Avatar kind={kind} crop="waist" mood={script.you} className={phone ? 'h-[250px]' : 'h-[280px]'} />
        </div>
      </div>

      {beat === 0 && <AdCard onOpen={() => setBeat(1)} />}
      {beat >= 4 && <AdCard stamp />}
      {phone && <SalePage play={beat === 3} found={found} hint={hint} shake={shake} onTap={tap} secs={secs} />}

      <Banner>{ROOM_TITLE}</Banner>
      <Dialogue speaker={script.speaker} text={script.text} typer={typer} place={phone ? 'left-[30px] w-[590px] top-[340px] h-[122px]' : null} />

      {beat === 3 ? (
        <p className="absolute left-[30px] top-[482px] z-20 flex h-[30px] items-center gap-1.5 rounded-full border-2 border-vn-alert bg-white px-3 font-display text-[15px] font-extrabold text-[#B3262B]" aria-live="polite">
          <Icon.flag className="h-[18px] w-[18px]" /> Red flags {found.length}/{FLAG_KEYS.length}
        </p>
      ) : (
        <div className={phone ? 'pointer-events-none absolute inset-0 -translate-x-[85px]' : 'contents'}><ProgressDots total={BEATS} current={beat} /></div>
      )}

      {beat === 1 && (
        <div className="absolute right-[340px] top-[478px] z-20 flex gap-2.5">
          <Choice onClick={() => choose('A')}>{DEAL_LINES.choiceA}</Choice>
          <Choice onClick={() => choose('B')}>{DEAL_LINES.choiceB}</Choice>
        </div>
      )}
      {beat === 3 && (
        <div className="absolute right-[340px] top-[478px] z-20 flex gap-3">
          <button type="button" onClick={showHint} disabled={allFound} className={`${pillBase} h-[38px] border-2 border-town-ink bg-white shadow-btn hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0`}>
            Hint
          </button>
          <button
            type="button"
            onClick={next}
            disabled={!allFound}
            className={`${pillBase} h-[38px] w-[120px] bg-vn-btn text-[18px] shadow-[0_4px_0_#C9822B] hover:-translate-y-0.5 active:translate-y-[3px] disabled:cursor-not-allowed disabled:bg-[#E3E6EC] disabled:text-town-muted disabled:shadow-none disabled:hover:translate-y-0`}
          >
            Next
          </button>
        </div>
      )}
      {beat === 2 && <div className="pointer-events-none absolute inset-y-0 left-0 w-[675px] [&>button]:pointer-events-auto"><NextButton onClick={next} /></div>}
      {beat >= 4 && <NextButton onClick={next} label={beat === BEATS - 1 ? 'Continue ▶' : 'Next'} />}
      {beat === 0 && <NextButton onClick={next} />}

      {end && <EndCard onReplay={replay} onContinue={onDone} />}
    </section>
  );
}
