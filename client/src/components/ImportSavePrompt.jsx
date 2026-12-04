import { useEffect, useRef } from 'react';
import { Avatar } from './Characters.jsx';
import { Pill, TownCard } from './town.jsx';

/**
 * Shown on the Start screen once, when this browser still has a save from before the online version.
 * "Continue it" imports it as a player; "Start fresh" leaves it alone and never asks again.
 */
export default function ImportSavePrompt({ name, avatar, onImport, onDismiss }) {
  const first = useRef(null);
  useEffect(() => { first.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onDismiss(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDismiss]);

  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-town-ink/35 motion-safe:animate-fade" role="dialog" aria-modal="true" aria-labelledby="import-title" aria-describedby="import-text">
      <TownCard className="flex w-[400px] flex-col items-center px-8 pb-6 pt-5 text-center motion-safe:animate-pop">
        <span aria-hidden className="flex h-[74px] w-[74px] justify-center overflow-hidden rounded-full border-2 border-town-ink bg-town-mint">
          <Avatar kind={avatar === 'girl' ? 'girl' : 'boy'} crop="waist" className="mt-1 h-[96px] shrink-0" />
        </span>
        <h2 id="import-title" className="mt-2 font-display text-[26px] font-extrabold leading-tight text-town-ink">We found your saved game</h2>
        <p id="import-text" className="mt-1 font-body text-[14px] font-semibold text-town-muted">
          <span className="font-extrabold text-town-ink [overflow-wrap:anywhere]">{name}</span>&apos;s progress is still on this device. Keep playing where you left off?
        </p>
        <div className="mt-4 flex gap-3">
          <Pill ref={first} tone="teal" className="h-[38px] min-w-[150px] text-[15px] font-extrabold active:scale-[0.97]" onClick={onImport}>Continue it</Pill>
          <Pill tone="coral" className="h-[38px] min-w-[120px] text-[15px] font-extrabold active:scale-[0.97]" onClick={onDismiss}>Start fresh</Pill>
        </div>
      </TownCard>
    </div>
  );
}
