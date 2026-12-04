import { useCallback, useEffect, useRef, useState } from 'react';
import { LINKS } from '../../data/chapter3.js';
import { KuyaJun } from '../../components/Characters.jsx';
import { BagButton, Icon, Pill, TownCard } from '../../components/town.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';
import { useSound } from '../../audio/SoundContext.jsx';

/** 3-7: read each address and answer Safe or Unsafe (S / U keys work too). */
export default function LinkCheck({ wallet, onDone, onExit }) {
  const [i, setI] = useState(0);
  const [results, setResults] = useState([]);
  const [phase, setPhase] = useState('ask'); // ask | right | wrong | done
  const [announce, setAnnounce] = useState(`Link 1 of ${LINKS.length}.`);
  const continueRef = useRef(null);
  const play = useSound();
  const link = LINKS[i];

  const advance = useCallback((nextResults) => {
    if (i === LINKS.length - 1) {
      setPhase('done');
      setTimeout(() => onDone(nextResults), 900);
      return;
    }
    setI(i + 1);
    setPhase('ask');
    setAnnounce(`Link ${i + 2} of ${LINKS.length}.`);
  }, [i, onDone]);

  const answer = useCallback((saysSafe) => {
    if (phase !== 'ask') return;
    const correct = saysSafe === link.safe;
    const next = [...results, { i, correct, saysSafe }]; // the answer itself, so the server can recheck it
    setResults(next);
    play(correct ? 'good' : 'bad');
    if (correct) {
      setPhase('right');
      setAnnounce(`Correct! That link is ${link.safe ? 'safe' : 'unsafe'}. Plus 10 points.`);
      setTimeout(() => advance(next), 750);
    } else {
      setPhase('wrong');
      setAnnounce(`Not quite. ${link.why}`);
    }
  }, [phase, link, results, i, advance, play]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey) return;
      if (e.key === 's' || e.key === 'S') answer(true);
      if (e.key === 'u' || e.key === 'U') answer(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answer]);

  useEffect(() => { if (phase === 'wrong') continueRef.current?.focus(); }, [phase]);

  const [a, b] = link.mark;
  const answered = results.length;
  const big = 'flex h-[72px] items-center justify-center rounded-full font-display text-[30px] font-bold leading-none text-town-ink shadow-btn transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-btn-press focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none';

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Check the links">
      <SkyFrame />
      <h2 className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">Chapter 3: Links</h2>
      <BagButton wallet={wallet} items={[]} className="right-6 top-3.5" />

      <TownCard className="absolute left-[29px] top-[70px] h-[384px] w-[902px] px-5 pt-3">
        {/* Kuya Jun's hint */}
        <div className="flex h-[88px] items-center gap-4 rounded-2xl border-2 border-town-teal bg-vn-box px-5">
          <span className="h-[62px] w-[62px] shrink-0 overflow-hidden rounded-full border-2 border-town-ink bg-[#C6D8EC]">
            <KuyaJun crop="avatar" mood={phase === 'right' ? 'happy' : phase === 'wrong' ? 'serious' : 'smile'} className="h-full" />
          </span>
          <p className={`font-body text-[16px] font-bold leading-snug ${phase === 'wrong' ? 'text-vn-alert' : 'text-town-ink'}`}>
            <strong className="font-extrabold text-town-ink">Kuya Jun:</strong>{' '}
            {phase === 'wrong' ? link.why : phase === 'right' ? 'Nice reading! That one is correct.' : 'Read the whole address, one character at a time. Scammers rely on you reading fast.'}
          </p>
        </div>

        {/* URL bar */}
        <div
          key={`${i}-${phase === 'wrong'}`}
          className={`mt-4 flex h-[84px] items-center gap-4 rounded-full border-2 border-town-ink bg-white px-8 ${phase === 'wrong' ? 'motion-safe:animate-shake' : ''}`}
        >
          <Icon.lock className="h-6 w-6 shrink-0 text-town-muted" />
          <p className="font-mono text-[30px] font-semibold tracking-tight text-town-ink" aria-label={`Address: ${link.url}`}>
            {link.url.slice(0, a)}
            <span className={phase === 'wrong' ? `rounded-sm underline decoration-[3px] underline-offset-4 ${link.safe ? 'decoration-town-teal' : 'bg-vn-alert/10 text-vn-alert decoration-vn-alert'}` : ''}>{link.url.slice(a, b)}</span>
            {link.url.slice(b)}
          </p>
        </div>

        {/* Answers */}
        {phase === 'wrong' ? (
          <div className="mt-5 flex h-[72px] items-center justify-center">
            <Pill ref={continueRef} tone="orange" className="h-[56px] min-w-[220px] text-[22px] font-extrabold" onClick={() => advance(results)}>
              Continue <Icon.play className="h-[0.8em] w-[0.8em]" />
            </Pill>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-5">
            <button type="button" data-own-sound disabled={phase !== 'ask'} onClick={() => answer(true)} className={`${big} bg-town-teal`} aria-keyshortcuts="S">Safe</button>
            <button type="button" data-own-sound disabled={phase !== 'ask'} onClick={() => answer(false)} className={`${big} bg-town-coral`} aria-keyshortcuts="U">Unsafe</button>
          </div>
        )}

        {/* Progress: thick bar with the label centred inside */}
        <div key={answered} className={`relative mt-5 h-[24px] overflow-hidden rounded-full bg-[#E3E6EC] ${phase === 'right' ? 'motion-safe:animate-flashgood' : ''}`}>
          <span className="absolute inset-y-0 left-0 rounded-full bg-town-orange transition-[width] duration-300" style={{ width: `${(answered / LINKS.length) * 100}%` }} />
          <span className="absolute inset-0 grid place-items-center pt-0.5 font-display text-[13px] font-bold leading-none text-town-ink">
            Link {Math.min(i + 1, LINKS.length)} of {LINKS.length}
          </span>
        </div>
      </TownCard>

      <p className="sr-only" aria-live="polite">{announce}</p>
      <Pill tone="coral" className="absolute bottom-6 right-6 h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
    </section>
  );
}
