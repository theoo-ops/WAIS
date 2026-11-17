import { useEffect, useState } from 'react';
import { BUCKETS, ITEMS, TINTS } from '../data/game.js';
import { Button, Panel, Scene } from '../components/ui.jsx';

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export default function Task({ onFinish, onExit }) {
  const [left, setLeft] = useState(ITEMS);
  const [picked, setPicked] = useState(null);
  const [misses, setMisses] = useState([]);
  const [note, setNote] = useState('');
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const current = left.find((i) => i.id === picked) || left[0];

  function place(item, bucket) {
    if (!item) return;
    const wrong = item.answer !== bucket;
    const missed = wrong ? [...misses, item] : misses;
    const rest = left.filter((i) => i.id !== item.id);
    setMisses(missed);
    setLeft(rest);
    setPicked(null);
    setNote(wrong ? `Not quite: ${item.name} is a ${item.answer}.` : `Nice! ${item.name} is a ${item.answer}.`);
    if (!rest.length) {
      const correct = ITEMS.length - missed.length;
      onFinish({ correct, xp: correct * 10, stars: missed.length === 0 ? 3 : missed.length <= 2 ? 2 : 1, miss: missed[0] || null });
    }
  }

  return (
    <Scene>
      <h2 className="absolute left-8 top-4 text-3xl font-bold">Chapter 1 - Grocery</h2>
      <span className="absolute right-6 top-4 rounded-full bg-wais-teal px-5 py-2 text-sm font-semibold text-white">Bag - Pick: {current?.name}</span>
      <Panel className="absolute inset-x-6 top-16 !p-5">
        <div className="flex justify-between text-lg font-bold"><span>Time {clock(secs)}</span><span>Sorted {ITEMS.length - left.length} / {ITEMS.length}</span></div>
        <div className="mt-3 flex min-h-[74px] gap-3 rounded-2xl border-2 border-slate-300 p-3" role="group" aria-label="Items to sort">
          {left.map((it, i) => (
            <button
              key={it.id}
              draggable
              onDragStart={() => setPicked(it.id)}
              onClick={() => setPicked(it.id)}
              aria-pressed={current?.id === it.id}
              className={`h-12 w-40 touch-manipulation rounded-xl text-lg font-semibold transition-transform duration-150 ease-out focus-visible:outline focus-visible:outline-4 focus-visible:outline-wais-ink ${TINTS[i % 4]} ${current?.id === it.id ? 'scale-105 ring-4 ring-wais-ink' : ''}`}
            >
              {it.name}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-5">
          {BUCKETS.map((b) => (
            <button
              key={b.id}
              onClick={() => place(current, b.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => place(current, b.id)}
              className={`flex h-[170px] touch-manipulation flex-col items-center justify-center rounded-3xl text-white shadow-[0_4px_0_rgba(0,0,0,.2)] transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-wais-ink ${b.cls}`}
            >
              <span className="text-5xl font-bold">{b.label}</span>
              <span className="mt-1 text-base font-semibold">{b.hint}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold" aria-live="polite">{note || 'Drag each item to the correct bucket before time runs out.'}</p>
          <Button tone="coral" className="h-10 shrink-0 text-base" onClick={onExit}>Exit</Button>
        </div>
      </Panel>
    </Scene>
  );
}
