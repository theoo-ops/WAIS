import { useEffect } from 'react';
import { ALL_BADGES, finalStats, playerName } from '../../data/finale.js';
import { useSound } from '../../audio/SoundContext.jsx';
import { AteBea, Avatar } from '../../components/Characters.jsx';
import { Icon, Pill, TownCard, useScreenFocus } from '../../components/town.jsx';
import Plaza from './Plaza.jsx';

const STAR = 'M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9z';

/** Finale-12: the final stats card over the festival plaza. */
export function FinalStats({ game, onContinue }) {
  const heading = useScreenFocus();
  const s = finalStats(game);
  const tiles = [
    { icon: Icon.peso, value: `₱${s.saved.toLocaleString('en-US')}`, label: 'Money saved' },
    { icon: Icon.shield, value: s.scams, label: 'Scams avoided' },
    { icon: Icon.checkCircle, value: `${s.accuracy}%`, label: 'Overall accuracy' },
    { icon: Icon.badge, value: s.badges.length, label: 'Badges earned' },
  ];
  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Your final stats">
      <Plaza variant="stats" />
      <TownCard className="absolute left-[259px] top-[108px] flex min-h-[296px] w-[442px] flex-col items-center px-5 pb-8 pt-4 motion-safe:animate-card">
        <h2 ref={heading} tabIndex={-1} className="font-display text-[24px] font-extrabold leading-tight text-town-ink outline-none [overflow-wrap:anywhere]"><bdi>{playerName(game.player)}</bdi>&apos;s Final Stats</h2>
        <ul className="mt-3 grid w-full grid-cols-4 gap-2.5">
          {tiles.map(({ icon: I, value, label }) => (
            <li key={label} className="flex h-[86px] flex-col items-center justify-center rounded-xl border-2 border-town-teal bg-town-mint text-center">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-town-ink"><I className="h-4 w-4" /></span>
              <span className="mt-1 font-display text-[16px] font-extrabold leading-none text-town-ink">{value}</span>
              <span className="mt-1 font-body text-[10.5px] font-bold leading-tight text-town-muted">{label}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-body text-[12px] font-extrabold text-town-muted">Badges earned</p>
        <ul className="mt-2 grid w-full grid-cols-8 gap-1" aria-label={`${s.badges.length} of ${ALL_BADGES.length} badges earned`}>
          {ALL_BADGES.map((b) => {
            const got = s.badges.includes(b);
            return (
              <li key={b} className="flex flex-col items-center text-center">
                <svg viewBox="0 0 40 40" className="h-[38px] w-[38px]" aria-hidden>
                  <circle cx="20" cy="20" r="17" fill={got ? '#F9C846' : '#E3E6EC'} stroke="#1F2A44" strokeWidth="2" />
                  <path d={STAR} transform="translate(8 8)" fill={got ? '#1F2A44' : '#C9CEDA'} />
                </svg>
                <span className={`mt-1 font-body text-[9.5px] font-extrabold leading-tight ${got ? 'text-town-ink' : 'text-town-muted'}`}>{b}<span className="sr-only">{got ? ', earned' : ', not earned'}</span></span>
              </li>
            );
          })}
        </ul>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
          <Pill tone="orange" className="h-[44px] min-w-[170px] text-[18px] font-extrabold" onClick={onContinue}>
            Continue <Icon.play className="h-[0.9em] w-[0.9em]" />
          </Pill>
        </div>
      </TownCard>
    </section>
  );
}

/** Finale-13: certificate of completion on the festival stage. */
export function Certificate({ game, onPlayAgain, onMenu }) {
  const heading = useScreenFocus();
  const play = useSound();
  // Ate Bea's "GOOD JOB!" fanfare (music) with the crowd's applause (sound effect) as it appears
  useEffect(() => { play('goodJob'); play('cheer'); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const kind = game.player.avatar === 'girl' ? 'girl' : 'boy';
  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Certificate of completion">
      <Plaza variant="cert" />
      <div className="absolute left-[240px] top-[64px] h-[330px] w-[480px] rounded-[22px] border-[4px] border-town-orange bg-[#FFFBEF] p-2 shadow-card motion-safe:animate-card">
        <div className="relative flex h-full flex-col items-center rounded-[16px] border-2 border-[#F5D9A8] px-6 pt-3 text-center">
          <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full border-[3px] border-town-teal bg-town-sun pt-0.5 font-display text-[18px] font-extrabold text-town-ink">W</span>
          <h2 ref={heading} tabIndex={-1} className="mt-2 font-display text-[21px] font-extrabold leading-tight tracking-wide text-town-ink outline-none">CERTIFICATE OF COMPLETION</h2>
          <p className="font-body text-[13px] font-bold text-town-muted">Brightville Graduate</p>
          <p className="mt-3 font-body text-[12px] font-bold text-town-ink">Awarded to</p>
          <p className="mt-0.5 w-[260px] border-b-2 border-town-ink pb-1 font-display text-[24px] font-extrabold leading-tight text-[#3E9F8E] [overflow-wrap:anywhere]"><bdi>{playerName(game.player)}</bdi></p>
          <p className="mt-3 max-w-[340px] font-body text-[13.5px] font-bold leading-snug text-town-ink">for surviving the month, building savings, and not getting scammed.</p>
          <svg viewBox="0 0 60 60" className="absolute bottom-3 right-4 h-[58px] w-[58px]" aria-hidden>
            <circle cx="30" cy="30" r="27" fill="#F9C846" stroke="#1F2A44" strokeWidth="2.5" />
            <circle cx="30" cy="30" r="21" fill="none" stroke="#E0A23A" strokeWidth="1.5" />
            <path d={STAR} transform="translate(15 15) scale(1.25)" fill="#1F2A44" />
          </svg>
        </div>
      </div>
      <div className="absolute left-1/2 top-[402px] flex -translate-x-1/2 gap-4">
        <Pill tone="orange" className="h-[42px] min-w-[150px] text-[17px] font-extrabold" onClick={onPlayAgain}>Play again</Pill>
        <button
          type="button"
          onClick={onMenu}
          className="h-[42px] min-w-[150px] rounded-full border-2 border-town-ink bg-white px-5 font-display text-[17px] font-extrabold text-town-ink shadow-btn transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-[3px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-town-ink motion-reduce:transition-none"
        >
          Back to Menu
        </button>
      </div>
      <div className="pointer-events-none absolute left-[-6px] top-[296px] motion-safe:animate-idle"><Avatar kind={kind} mood="excited" className="h-[236px]" /></div>
      <div className="pointer-events-none absolute left-[838px] top-[296px] motion-safe:animate-idle motion-safe:[animation-delay:300ms]"><AteBea full mood="happy" className="h-[236px]" /></div>
    </section>
  );
}
