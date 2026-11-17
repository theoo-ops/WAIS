import { useState } from 'react';
import { CUTSCENE } from '../data/game.js';
import { Teller } from '../components/Characters.jsx';
import { Button, Scene } from '../components/ui.jsx';

function Bank() {
  return (
    <div aria-hidden className="flex w-[340px] flex-col items-center">
      <div className="h-24 w-full bg-white [clip-path:polygon(50%_0,100%_100%,0_100%)]" />
      <div className="h-4 w-[320px] bg-stone-200" />
      <div className="flex h-40 w-[300px] justify-around bg-white px-3">
        {[0, 1, 2, 3, 4].map((n) => <i key={n} className="h-full w-10 bg-[#2b3050]" />)}
      </div>
      <div className="h-3 w-[320px] bg-stone-300" />
      <div className="h-3 w-[340px] bg-stone-400" />
    </div>
  );
}

export default function Cutscene({ onDone }) {
  const [i, setI] = useState(0);
  const last = i === CUTSCENE.lines.length - 1;
  return (
    <Scene>
      <span className="absolute left-6 top-5 rounded-full bg-wais-amber px-5 py-1.5 font-semibold">{CUTSCENE.lesson}</span>
      <div className="absolute bottom-[100px] left-20"><Teller className="h-[340px]" /></div>
      <div className="absolute bottom-[100px] right-24"><Bank /></div>
      <span className="absolute bottom-[124px] left-6 z-10 rounded-full bg-wais-teal px-3 py-1 text-sm font-semibold text-white">{CUTSCENE.place}</span>
      <div className="absolute inset-x-6 bottom-5 z-10 flex h-24 items-center justify-between gap-6 rounded-2xl border-4 border-wais-teal bg-white px-5">
        <div>
          <p className="text-xl font-semibold" aria-live="polite">{CUTSCENE.lines[i]}</p>
          <div className="mt-2 flex gap-1.5" aria-hidden>
            {CUTSCENE.lines.map((_, n) => <i key={n} className={`h-2 w-2 rounded-full ${n === i ? 'bg-wais-teal' : 'bg-slate-300'}`} />)}
          </div>
        </div>
        <Button tone="teal" className="shrink-0" onClick={() => (last ? onDone() : setI(i + 1))}>{last ? 'Start' : 'Next'}</Button>
      </div>
    </Scene>
  );
}
