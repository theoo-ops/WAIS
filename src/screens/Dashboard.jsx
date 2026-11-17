import { useState } from 'react';
import { NODES } from '../data/game.js';
import { Button } from '../components/ui.jsx';

const BLOBS = ['left-[3%] top-[22%] h-28 w-28', 'left-[44%] top-[8%] h-20 w-20', 'right-[6%] top-[22%] h-24 w-24', 'left-[8%] bottom-[8%] h-20 w-20', 'right-[8%] bottom-[10%] h-28 w-28', 'left-[70%] top-[78%] h-16 w-16'];

function Cube({ c, icon }) {
  return (
    <svg viewBox="0 0 100 110" className="h-[100px] w-[92px] drop-shadow-lg" aria-hidden>
      <polygon points="50,4 96,30 50,56 4,30" fill={c[0]} />
      <polygon points="4,30 50,56 50,106 4,80" fill={c[1]} />
      <polygon points="50,56 96,30 96,80 50,106" fill={c[2]} />
      <text x="50" y="40" textAnchor="middle" fontSize="24">{icon}</text>
    </svg>
  );
}

export default function Dashboard({ game, onTask }) {
  const { stars, xp, wallet, player } = game;
  const [note, setNote] = useState('');
  const [bag, setBag] = useState(false);
  const done = (n, i) => i === 0 || Boolean(stars[n.id]);
  const cur = NODES.findIndex((n, i) => !done(n, i));
  const fill = Math.floor((xp % 100) / 10);
  const path = NODES.map((n) => n.pt).join(' ');

  function open(n, i) {
    if (cur !== -1 && i > cur) return setNote('Finish the earlier stops first.');
    if (!n.playable) return setNote(i === 0 ? 'You already visited the Budget Bank.' : 'This stop is coming soon.');
    setNote('');
    onTask();
  }

  return (
    <main className="absolute inset-0 overflow-hidden bg-[#45b96b]">
      {BLOBS.map((b) => <i key={b} aria-hidden className={`absolute rounded-full bg-green-700/25 ${b}`} />)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
        <polyline points={path} fill="none" stroke="#f2d7a6" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" className="[vector-effect:non-scaling-stroke]" />
        <polyline points={path} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeDasharray="8 12" strokeLinecap="round" strokeLinejoin="round" className="[vector-effect:non-scaling-stroke]" />
      </svg>
      {NODES.map((n, i) => {
        const locked = cur !== -1 && i > cur;
        return (
          <button
            key={n.id}
            onClick={() => open(n, i)}
            aria-label={`${n.label}${locked ? ' (locked)' : ''}`}
            className={`absolute ${n.pos} flex -translate-x-1/2 -translate-y-1/2 touch-manipulation flex-col items-center transition-opacity duration-150 focus-visible:outline focus-visible:outline-4 focus-visible:outline-wais-ink ${locked ? 'opacity-60' : ''}`}
          >
            <span className="h-7 text-2xl leading-none text-wais-sun" aria-hidden>{'★'.repeat(stars[n.id] || 0)}</span>
            <span className={i === cur ? 'motion-safe:animate-bob' : ''}><Cube c={n.c} icon={locked ? '🔒' : n.icon} /></span>
            <span className="mt-1 rounded-full bg-white px-3 py-0.5 text-sm font-semibold">{n.label}</span>
          </button>
        );
      })}
      <header className="absolute inset-x-4 top-4 z-20 flex items-center gap-3">
        <div className="rounded-2xl bg-white px-4 py-1.5 text-sm font-bold">
          Level {1 + Math.floor(xp / 100)} on Journey
          <div className="mt-1 flex gap-0.5" aria-hidden>
            {Array.from({ length: 10 }, (_, n) => <i key={n} className={`h-2 w-4 rounded-full ${n < fill ? 'bg-wais-amber' : 'bg-slate-200'}`} />)}
          </div>
        </div>
        <Button tone="teal" className="h-10 text-base" onClick={onTask}>Task</Button>
        <span className="ml-auto rounded-full bg-white px-5 py-2 text-sm font-bold">{player.name || 'Player Name'}</span>
        <Button tone="amber" className="h-10 text-base" aria-expanded={bag} onClick={() => setBag((b) => !b)}>Backpack</Button>
        {bag && <p className="absolute right-0 top-12 rounded-2xl bg-white p-3 text-sm font-bold shadow-xl">Wallet ₱{wallet} · {xp} XP</p>}
      </header>
      <p className="absolute bottom-3 left-5 text-sm font-semibold text-white" aria-live="polite">{note || (cur === -1 ? 'All stops cleared' : `Current: ${NODES[cur].label}`)}</p>
    </main>
  );
}
