import { useState } from 'react';
import { Button, Logo, Panel, Scene } from '../components/ui.jsx';

export default function Start({ canContinue, onStart, onContinue }) {
  const [help, setHelp] = useState(false);
  return (
    <Scene>
      <div className="absolute inset-x-0 top-10 flex flex-col items-center gap-2 text-center">
        <div className="motion-safe:animate-pop"><Logo /></div>
        <h1 className="text-[112px] font-bold leading-none text-[#FFBF00] [-webkit-text-stroke:5px_black] [paint-order:stroke_fill] motion-safe:animate-pop [animation-delay:80ms]">WAIS</h1>
        <p className="rounded-lg bg-white px-5 py-1 text-base font-semibold motion-safe:animate-pop [animation-delay:160ms]">Web-based Adventure Game for Interactive Skills</p>
        <div className="mt-3 flex gap-4 motion-safe:animate-pop [animation-delay:240ms]">
          <Button tone="sun" className="w-40" onClick={onStart}>▶ Start</Button>
          <Button tone="teal" className="w-40" disabled={!canContinue} onClick={onContinue}>↪ Continue</Button>
        </div>
        <Button tone="coral" className="w-52 motion-safe:animate-pop [animation-delay:320ms]" onClick={() => setHelp(true)}>How to Play?</Button>
      </div>
      {help && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-black/30">
          <Panel className="w-[520px] text-center text-lg">
            <p>Walk the map, enter a stop, and sort each item as a Need (helps you live and work) or a Want (nice to have). Fewer mistakes earn more stars and XP.</p>
            <Button className="mt-4" onClick={() => setHelp(false)}>Got it</Button>
          </Panel>
        </div>
      )}
    </Scene>
  );
}
