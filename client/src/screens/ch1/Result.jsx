import { useEffect } from 'react';
import { EdgeScene } from '../../components/SkyFrame.jsx';
import { useSound } from '../../audio/SoundContext.jsx';
import { CountTo, Icon, Pill, TownCard, useScreenFocus } from '../../components/town.jsx';

const DELAYS = ['[animation-delay:150ms]', '[animation-delay:300ms]', '[animation-delay:450ms]'];
const CONFETTI_COLORS = ['#F7B96A', '#8FC3EC', '#86C79B', '#F4A6C0', '#F9C846', '#B9A8DD'];
const CONFETTI = Array.from({ length: 14 }, (_, i) => ({
  left: 6 + ((i * 53) % 88),
  delay: (i % 5) * 120,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  w: i % 3 ? 8 : 12,
  round: i % 4 === 0,
}));

function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-20 overflow-hidden motion-reduce:hidden">
      {CONFETTI.map((c, i) => (
        <span
          key={i}
          className={`absolute top-0 h-3 motion-safe:animate-confetti ${c.round ? 'rounded-full' : 'rounded-[2px]'}`}
          style={{ left: `${c.left}%`, width: c.w, background: c.color, animationDelay: `${c.delay}ms` }}
        />
      ))}
    </div>
  );
}

function Star({ on, delay, sparkle }) {
  return (
    <span className={`relative ${on ? `motion-safe:animate-starpop ${delay}` : ''}`}>
      <svg viewBox="0 0 24 24" className="h-[60px] w-[60px]" aria-hidden>
        <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z" fill={on ? '#F9C846' : '#C9CEDA'} stroke="#1F2A44" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
      {sparkle && (
        <svg viewBox="0 0 24 24" className="absolute -right-2 -top-1 h-5 w-5 text-white motion-safe:animate-ping [animation-delay:700ms]" aria-hidden>
          <path d="M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" fill="currentColor" stroke="#F9C846" strokeWidth="1" />
        </svg>
      )}
    </span>
  );
}

/** 1-5: results. result = { title, stars, xpGain, wallet, badge, badge2?, unlocked, explanation, retryOnly? } */
export default function Result({ result, onRetry, onContinue }) {
  const heading = useScreenFocus();
  const { title, stars, xpGain, wallet, badge, badge2, unlocked, explanation } = result;
  const play = useSound();
  useEffect(() => { // in step with the stars popping in
    const t = setTimeout(() => play(stars > 0 ? 'win' : 'lose', { stars }), 150);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <EdgeScene variant="result">
      {result.stars > 0 && <Confetti />}
      <p className="sr-only" aria-live="polite">{`${title.replace('!', '')}, ${stars} of 3 stars.`}</p>
      <div className="absolute inset-0 grid place-items-center pb-6">
        <TownCard className="flex h-[458px] w-[615px] flex-col items-center px-7 pt-5 text-center motion-safe:animate-card">
          <h2 ref={heading} tabIndex={-1} className="font-display text-[40px] font-extrabold leading-tight text-town-ink outline-none">{title}</h2>
          <div className="mt-1 flex gap-1" role="img" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((i) => <Star key={i} on={i < stars} delay={DELAYS[i]} sparkle={stars > 0 && i === stars - 1} />)}
          </div>
          <p className="mt-2 font-display text-[19px] font-bold text-env-reward">
            +<CountTo value={xpGain} from={0} /> XP · Wallet ₱{wallet}
          </p>

          {(badge || unlocked) && (
            <div className="mt-3 flex gap-3">
              {badge && (
                <span className="flex w-[262px] items-center justify-center gap-1.5 rounded-full border-2 border-town-teal bg-town-mint px-3.5 py-1 font-body text-[12px] font-extrabold text-town-ink">
                  <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-town-ink bg-town-gold"><Icon.badge className="h-3.5 w-3.5" /></span>
                  Badge: {badge}
                </span>
              )}
              {badge2 && (
                <span className="flex w-[262px] items-center justify-center gap-1.5 rounded-full border-2 border-town-teal bg-town-mint px-3.5 py-1 font-body text-[12px] font-extrabold text-town-ink">
                  <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-town-ink bg-town-gold"><Icon.badge className="h-3.5 w-3.5" /></span>
                  Badge: {badge2}
                </span>
              )}
              {unlocked && !badge2 && (
                <span className="flex w-[262px] items-center justify-center gap-1.5 rounded-full border-2 border-town-teal bg-town-mint px-3.5 py-1 font-body text-[12px] font-extrabold text-town-ink">
                  <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-town-ink bg-white"><Icon.unlock className="h-3.5 w-3.5" /></span>
                  Unlocked: {unlocked}
                </span>
              )}
            </div>
          )}

          <div className="mt-4 w-full rounded-xl border-2 border-town-butter bg-vn-box px-4 py-3 text-left">
            <h3 className="font-body text-[13px] font-extrabold text-town-ink">Explanation:</h3>
            <p className="mt-0.5 font-body text-[13px] font-semibold leading-[1.45] text-town-ink">{explanation}</p>
          </div>

          <div className="mt-auto mb-6 flex gap-5">
            <Pill tone="teal" className="h-[42px] min-w-[150px] text-[17px] font-extrabold" onClick={onRetry}>
              <Icon.restart className="h-[1em] w-[1em]" /> Retry
            </Pill>
            {!result.retryOnly && (
              <Pill tone="orange" className="h-[42px] min-w-[150px] text-[17px] font-extrabold" onClick={onContinue}>
                Continue <Icon.play className="h-[0.9em] w-[0.9em]" />
              </Pill>
            )}
          </div>
        </TownCard>
      </div>
    </EdgeScene>
  );
}
