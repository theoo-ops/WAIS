import { useEffect, useId, useRef } from 'react';
import { Pill, TownCard } from './town.jsx';

const NoteIcon = ({ off = false, ...p }) => (
  <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M9 18V5.5l10-2V16" />
    <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
    <circle cx="16.5" cy="16" r="2.5" fill="currentColor" />
    {off && <path d="M3.5 3.5l17 17" strokeWidth={2.6} />}
  </svg>
);

/**
 * The round music button that opens Settings. `placement`: 'corner' (top-right, title screen) or
 * 'hud' (beside the map's XP badge). It shows a crossed note while the music is off.
 */
export function SettingsButton({ musicOn, onOpen, placement = 'corner' }) {
  const where = placement === 'hud' ? 'left-[194px] top-[7px]' : 'right-4 top-4';
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Settings, music ${musicOn ? 'on' : 'off'}`}
      title="Settings"
      className={`absolute z-20 grid h-[40px] w-[40px] place-items-center rounded-full border-[3px] border-town-teal bg-white text-town-ink shadow-card transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink motion-reduce:transition-none ${where}`}
    >
      <NoteIcon off={!musicOn} className="h-[20px] w-[20px]" />
    </button>
  );
}

/** Settings: background music on/off and its volume. Changes apply (and are saved) at once. */
export function SettingsDialog({ musicOn, musicVolume, onMusicOn, onVolume, onClose }) {
  const first = useRef(null);
  const volumeId = useId();
  const percent = Math.round(musicVolume * 100);

  useEffect(() => { first.current?.focus(); }, []);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-[60] grid place-items-center bg-town-ink/35 motion-safe:animate-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <TownCard className="flex w-[360px] flex-col px-7 pb-6 pt-5 motion-safe:animate-pop">
        <h2 id="settings-title" className="text-center font-display text-[26px] font-extrabold leading-tight text-town-ink">Settings</h2>

        <div className="mt-4 flex items-center justify-between">
          <span id="music-label" className="font-display text-[17px] font-bold text-town-ink">Background music</span>
          <button
            ref={first}
            type="button"
            role="switch"
            aria-checked={musicOn}
            aria-labelledby="music-label"
            onClick={() => onMusicOn(!musicOn)}
            className={`relative h-[30px] w-[56px] shrink-0 rounded-full border-2 transition-colors duration-150 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink ${musicOn ? 'border-town-teal bg-town-teal' : 'border-town-sidewalk bg-town-cream'}`}
          >
            <span aria-hidden className={`absolute left-0 top-[3px] h-[20px] w-[20px] rounded-full bg-white shadow-[0_1px_3px_rgba(31,42,68,.3)] transition-transform duration-150 ease-out motion-reduce:transition-none ${musicOn ? 'translate-x-[28px]' : 'translate-x-[3px]'}`} />
          </button>
        </div>

        <div className={`mt-4 transition-opacity duration-150 ${musicOn ? '' : 'opacity-50'}`}>
          <div className="flex items-center justify-between">
            <label htmlFor={volumeId} className="font-display text-[17px] font-bold text-town-ink">Volume</label>
            <span className="font-body text-[14px] font-extrabold tabular-nums text-town-muted" aria-hidden>{percent}%</span>
          </div>
          <input
            id={volumeId}
            type="range"
            min={0}
            max={100}
            step={5}
            value={percent}
            disabled={!musicOn}
            aria-valuetext={`${percent}%`}
            onChange={(e) => onVolume(Number(e.target.value) / 100)}
            className="mt-2 h-2 w-full cursor-pointer accent-town-teal disabled:cursor-not-allowed"
          />
        </div>

        <Pill tone="orange" className="mx-auto mt-6 h-[38px] min-w-[130px] text-[16px] font-extrabold active:scale-[0.97]" onClick={onClose}>Done</Pill>
      </TownCard>
    </div>
  );
}
