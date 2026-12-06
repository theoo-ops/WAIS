import { Badge, Icon, Pill, useScreenFocus } from '../components/town.jsx';

/** Screen 1 — Title. Rendered inside the shared <Scene> by App. */
/** savedName: the player whose game this device holds ('' for none). */
export default function Start({ savedName, onStart, onContinue, onForget, onHowTo }) {
  const canContinue = Boolean(savedName);
  const heading = useScreenFocus();
  return (
    <div className="absolute inset-x-0 top-14 flex flex-col items-center text-center">
      <Badge />
      <h1
        ref={heading}
        tabIndex={-1}
        className="mt-1.5 font-display text-[84px] font-extrabold leading-[.95] tracking-[2px] text-town-title outline-none [-webkit-text-stroke:7px_#1F2A44] [paint-order:stroke_fill] [text-shadow:3px_4px_0_#1F2A44]"
      >
        WAIS
      </h1>
      <p className="relative -mt-1.5 rounded-full border-2 border-town-teal bg-white px-4 py-1.5 font-body text-xs font-bold text-town-ink shadow-[0_4px_12px_rgba(31,42,68,.08)]">
        Web-based Adventure Game for Interactive Skills
      </p>
      <div className="mt-6 flex gap-3">
        <Pill tone="orange" className="h-[34px] min-w-[110px] text-sm" onClick={onStart}>
          <Icon.play className="h-[1em] w-[1em]" /> Start
        </Pill>
        <Pill
          tone="teal"
          className="h-[34px] min-w-[110px] text-sm"
          disabled={!canContinue}
          title={canContinue ? 'Continue your saved game' : 'No saved game yet'}
          onClick={onContinue}
        >
          <Icon.restart className="h-[1em] w-[1em]" /> Continue
        </Pill>
      </div>
      <Pill tone="coral" className="mt-3.5 h-[38px] min-w-[150px] text-[15px]" onClick={onHowTo}>How to Play?</Pill>
      {canContinue && (
        // Shared computers (school labs): the next person can drop the last player's game from this device.
        <button
          type="button"
          onClick={onForget}
          className="mt-3 max-w-[340px] rounded-full bg-white/80 px-3 py-1 font-body text-[12px] font-bold text-town-ink underline decoration-town-ink/40 underline-offset-2 transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-town-ink [overflow-wrap:anywhere]"
        >
          Not {savedName}? Remove this saved game
        </button>
      )}
    </div>
  );
}
