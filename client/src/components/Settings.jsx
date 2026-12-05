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

/** The round button look shared by the map's back button and the music button. */
const ROUND = 'absolute z-20 grid h-[40px] w-[40px] place-items-center rounded-full border-[3px] border-town-teal bg-white text-town-ink shadow-card transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.97] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink motion-reduce:transition-none';

/** On the map, right after the XP badge: back to the title screen (progress is already saved; Continue returns). */
export function BackToTitleButton({ onBack }) {
  return (
    <button type="button" onClick={onBack} aria-label="Back to the title screen" title="Back to the title screen" className={`${ROUND} left-[194px] top-[7px]`}>
      <svg viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="h-[20px] w-[20px]">
        <path d="M10 6l-6 6 6 6" />
        <path d="M4.5 12H20" />
      </svg>
    </button>
  );
}

/**
 * The round music button that opens Settings. `placement`: 'corner' (top-right, title screen) or
 * 'hud' (on the map, after the back button). It shows a crossed note while the music is off.
 */
export function SettingsButton({ musicOn, onOpen, placement = 'corner' }) {
  const where = placement === 'hud' ? 'left-[242px] top-[7px]' : 'right-4 top-4'; // hud: after the back button
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Settings, music ${musicOn ? 'on' : 'off'}`}
      title="Settings"
      className={`${ROUND} ${where}`}
    >
      <NoteIcon off={!musicOn} className="h-[20px] w-[20px]" />
    </button>
  );
}

/** One sound channel: an on/off switch and its volume slider (greyed out while off). */
function SoundRow({ label, on, volume, onToggle, onVolume, switchRef }) {
  const id = useId();
  const percent = Math.round(volume * 100);
  return (
    <section aria-labelledby={`${id}-label`} className="mt-4">
      <div className="flex items-center justify-between">
        <span id={`${id}-label`} className="font-display text-[17px] font-bold text-town-ink">{label}</span>
        <button
          ref={switchRef}
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby={`${id}-label`}
          onClick={() => onToggle(!on)}
          className={`relative h-[30px] w-[56px] shrink-0 rounded-full border-2 transition-colors duration-150 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink ${on ? 'border-town-teal bg-town-teal' : 'border-town-sidewalk bg-town-cream'}`}
        >
          <span aria-hidden className={`absolute left-0 top-[3px] h-[20px] w-[20px] rounded-full bg-white shadow-[0_1px_3px_rgba(31,42,68,.3)] transition-transform duration-150 ease-out motion-reduce:transition-none ${on ? 'translate-x-[28px]' : 'translate-x-[3px]'}`} />
        </button>
      </div>
      <div className={`mt-1.5 flex items-center gap-3 transition-opacity duration-150 ${on ? '' : 'opacity-50'}`}>
        <label htmlFor={`${id}-volume`} className="w-[58px] font-body text-[13px] font-extrabold text-town-muted">Volume</label>
        <input
          id={`${id}-volume`}
          type="range"
          min={0}
          max={100}
          step={5}
          value={percent}
          disabled={!on}
          aria-valuetext={`${percent}%`}
          onChange={(e) => onVolume(Number(e.target.value) / 100)}
          className="h-2 flex-1 cursor-pointer accent-town-teal disabled:cursor-not-allowed"
        />
        <span className="w-[38px] text-right font-body text-[13px] font-extrabold tabular-nums text-town-muted" aria-hidden>{percent}%</span>
      </div>
    </section>
  );
}

/** Settings: background music and sound effects (presses and mini-game sounds), each with on/off and volume. Changes apply (and save) at once. */
export function SettingsDialog({ musicOn, musicVolume, sfxOn, sfxVolume, onMusicOn, onVolume, onSfxOn, onSfxVolume, onClose }) {
  const first = useRef(null);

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
        <SoundRow label="Background music" on={musicOn} volume={musicVolume} onToggle={onMusicOn} onVolume={onVolume} switchRef={first} />
        <SoundRow label="Sound effects" on={sfxOn} volume={sfxVolume} onToggle={onSfxOn} onVolume={onSfxVolume} />
        <Pill tone="orange" className="mx-auto mt-6 h-[38px] min-w-[130px] text-[16px] font-extrabold active:scale-[0.97]" onClick={onClose}>Done</Pill>
      </TownCard>
    </div>
  );
}
