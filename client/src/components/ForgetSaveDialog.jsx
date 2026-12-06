import { useEffect, useRef } from 'react';
import { Avatar } from './Characters.jsx';
import { Pill, TownCard } from './town.jsx';

/**
 * Shared computers: before this device forgets a saved game ("Not you?" on the title screen, or Start over an
 * existing save). Removing it means the next person cannot open it with Continue; the safe choice has focus.
 */
export default function ForgetSaveDialog({ name, avatar, startingNew, onConfirm, onCancel }) {
  const keep = useRef(null);
  useEffect(() => { keep.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-town-ink/35 motion-safe:animate-fade" role="dialog" aria-modal="true" aria-labelledby="forget-title" aria-describedby="forget-text">
      <TownCard className="flex w-[420px] flex-col items-center px-8 pb-6 pt-5 text-center motion-safe:animate-pop">
        <span aria-hidden className="flex h-[74px] w-[74px] justify-center overflow-hidden rounded-full border-2 border-town-ink bg-town-mint">
          <Avatar kind={avatar === 'girl' ? 'girl' : 'boy'} crop="waist" className="mt-1 h-[96px] shrink-0" />
        </span>
        <h2 id="forget-title" className="mt-2 font-display text-[26px] font-extrabold leading-tight text-town-ink">
          {startingNew ? 'Start a new game?' : 'Remove this saved game?'}
        </h2>
        <p id="forget-text" className="mt-1 font-body text-[14px] font-semibold text-town-muted">
          <span className="font-extrabold text-town-ink [overflow-wrap:anywhere]">{name}</span>&apos;s game will be removed from this
          device{startingNew ? ' before the new game starts' : ''}. It cannot be continued after this.
        </p>
        <div className="mt-4 flex gap-3">
          <Pill ref={keep} tone="teal" className="h-[38px] min-w-[130px] text-[15px] font-extrabold active:scale-[0.97]" onClick={onCancel}>Keep it</Pill>
          <Pill tone="coral" className="h-[38px] min-w-[150px] text-[15px] font-extrabold active:scale-[0.97]" onClick={onConfirm}>
            {startingNew ? 'Remove and start' : 'Remove it'}
          </Pill>
        </div>
      </TownCard>
    </div>
  );
}
