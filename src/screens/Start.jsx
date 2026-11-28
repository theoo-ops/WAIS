import { Badge, Icon, Pill, useScreenFocus } from '../components/town.jsx';

/** Screen 1 — Title. Rendered inside the shared <Scene> by App. */
export default function Start({ canContinue, onStart, onContinue, onHowTo }) {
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
    </div>
  );
}
