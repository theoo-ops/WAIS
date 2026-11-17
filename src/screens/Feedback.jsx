import { Button, Panel, Scene } from '../components/ui.jsx';

const DELAYS = ['[animation-delay:0ms]', '[animation-delay:80ms]', '[animation-delay:160ms]'];

export default function Feedback({ result, wallet, onRetry, onContinue }) {
  const { stars, xp, miss } = result;
  return (
    <Scene>
      <div className="absolute inset-x-0 top-8 flex justify-center">
        <Panel className="w-[560px] text-center">
          <h2 className="text-5xl font-bold">Task Completed!</h2>
          <div className="my-2 flex justify-center gap-3 text-6xl" role="img" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < stars ? `text-wais-sun motion-safe:animate-pop ${DELAYS[i]}` : 'text-slate-300'}>★</span>
            ))}
          </div>
          <p className="text-lg font-bold text-wais-teal">+{xp} XP · Wallet ₱{wallet}</p>
          <div className="mt-4 rounded-2xl bg-wais-cream p-4 text-left">
            <h3 className="font-bold">Explanation</h3>
            <p>{miss ? miss.why : 'You sorted every item correctly. Needs keep you healthy and working. Wants are nice extras.'}</p>
          </div>
          <div className="mt-5 flex justify-center gap-4">
            <Button tone="teal" className="w-40" onClick={onRetry}>↻ Retry</Button>
            <Button tone="teal" className="w-40" onClick={onContinue}>Continue ▶</Button>
          </div>
        </Panel>
      </div>
    </Scene>
  );
}
