import { useEffect, useState } from 'react';
import { DEDUCTIONS, GROSS, HINTS, NET, QUIZ, ZONES, peso } from '../../data/chapter6.js';
import { Icon } from '../../components/town.jsx';
import { BankPanel } from '../ch5/Panel.jsx';

/**
 * 6-4: match each payslip deduction to what it pays for (drag it, or tap it then tap a box), then answer the
 * take-home-pay quiz. Wrong answers count as mistakes for the star rating.
 */
export default function Payslip({ wallet, onDone, onExit }) {
  const [held, setHeld] = useState(null); // deduction id being moved
  const [placed, setPlaced] = useState({}); // zone id -> deduction id
  const [quiz, setQuiz] = useState(null); // picked value
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState(null); // { text, good, key }
  const [shake, setShake] = useState(null);

  const done = Object.keys(placed).length === ZONES.length && quiz === NET;
  const isPlaced = (id) => Object.values(placed).includes(id);

  useEffect(() => {
    if (!done) return undefined;
    setMsg({ text: 'Great job! Now you know where your pay goes.', good: true, key: Date.now() });
    const t = setTimeout(() => onDone({ mistakes }), 1100);
    return () => clearTimeout(t);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  function place(id, zoneId) {
    setHeld(null);
    if (!id || placed[zoneId]) return;
    const d = DEDUCTIONS.find((x) => x.id === id);
    if (d.zone === zoneId) {
      setPlaced((p) => ({ ...p, [zoneId]: id }));
      setMsg({ text: `Yes! ${HINTS[id]}`, good: true, key: Date.now() });
    } else {
      setMistakes((m) => m + 1);
      setShake(zoneId);
      setTimeout(() => setShake(null), 420);
      setMsg({ text: `Not quite. ${HINTS[id]}`, good: false, key: Date.now() });
    }
  }

  function answer(value) {
    if (quiz === NET) return;
    const q = QUIZ.find((x) => x.value === value);
    if (value === NET) {
      setQuiz(value);
      setMsg({ text: `Right! ${peso(NET)} is your take-home pay.`, good: true, key: Date.now() });
    } else {
      setMistakes((m) => m + 1);
      setQuiz(value);
      setMsg({ text: `Not quite. ${q.why}`, good: false, key: Date.now() });
    }
  }

  return (
    <BankPanel label="Chapter 6 · Payslip" ariaLabel="Chapter 6, payslip" wallet={wallet} onExit={onExit} sky>
      {msg && (
        <p key={msg.key} role="status" className={`absolute inset-x-0 -top-[54px] z-20 mx-auto w-fit whitespace-nowrap rounded-full border-2 px-5 py-1.5 font-display text-[15px] font-bold text-town-ink shadow-card motion-safe:animate-pop ${msg.good ? 'border-town-status-green bg-[#DDF3E3]' : 'border-vn-alert bg-town-pink-tint'}`}>
          {msg.text}
        </p>
      )}
      <div className="flex h-full gap-4">
        {/* payslip */}
        <div className="flex w-[410px] shrink-0 flex-col rounded-2xl border-2 border-town-teal bg-white p-2.5">
          <p className="flex h-[28px] items-center justify-between rounded-lg bg-[#4E9F6B] px-3 font-body text-[11px] font-extrabold uppercase tracking-wide text-white">
            <span>Payslip</span><span className="normal-case tracking-normal">Month 1</span>
          </p>
          <ul className="mt-2 space-y-1.5" aria-label="Payslip lines">
            <li className="flex h-[30px] items-center justify-between rounded-lg border-2 border-[#E3E6EC] px-3 font-body text-[13px] font-extrabold text-town-ink">
              <span>Gross pay</span><span>{peso(GROSS)}</span>
            </li>
            {DEDUCTIONS.map((d) => {
              const used = isPlaced(d.id);
              const active = held === d.id;
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    draggable={!used}
                    disabled={used}
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', d.id); setHeld(d.id); }}
                    onDragEnd={() => setHeld(null)}
                    onClick={() => setHeld(active ? null : d.id)}
                    aria-pressed={active}
                    aria-label={`${d.label}, minus ${peso(d.amount)}${used ? ', matched' : active ? ', selected: now pick a box' : ', select to match'}`}
                    className={`flex h-[30px] w-full items-center gap-2 rounded-lg border-2 px-2 text-left font-body text-[13px] font-bold transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-1 focus-visible:outline-town-ink ${
                      used ? 'cursor-default border-[#E3E6EC] bg-[#F4F6F8] text-town-muted' : active ? 'cursor-grabbing border-town-teal bg-town-teal-tint text-town-ink' : 'cursor-grab border-[#E3E6EC] bg-white text-town-ink hover:border-town-teal'
                    }`}
                  >
                    <Icon.grip className="h-4 w-4 shrink-0 text-town-muted" />
                    <span className="flex-1">{d.label}{used && ' ✓'}</span>
                    <span className="text-town-muted">−{peso(d.amount)}</span>
                  </button>
                </li>
              );
            })}
            <li className="flex h-[30px] items-center justify-between rounded-lg border-2 border-town-teal bg-town-teal-tint px-3 font-body text-[13px] font-extrabold text-town-ink">
              <span>Net pay</span><span>{peso(NET)}</span>
            </li>
          </ul>
          <p className="mt-auto text-center font-body text-[11px] font-extrabold text-[#3E9F8E]">Drag each deduction to its purpose</p>
        </div>

        {/* purposes + quiz */}
        <div className="flex flex-1 flex-col gap-3">
          <ul className="grid grid-cols-2 gap-2.5" aria-label="What each deduction pays for">
            {ZONES.map((z) => {
              const got = placed[z.id] && DEDUCTIONS.find((d) => d.id === placed[z.id]);
              return (
                <li key={z.id}>
                  <button
                    type="button"
                    onClick={() => place(held, z.id)}
                    onDragOver={(e) => { if (!got) e.preventDefault(); }}
                    onDrop={(e) => { e.preventDefault(); place(e.dataTransfer.getData('text/plain'), z.id); }}
                    disabled={Boolean(got)}
                    aria-label={`${z.label}${got ? `: ${got.label}` : held ? ', drop here' : ''}`}
                    className={`flex h-[74px] w-full flex-col items-center justify-center gap-1.5 rounded-2xl border-2 bg-town-mint px-2 font-body transition-colors focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-1 focus-visible:outline-town-ink ${
                      got ? 'border-town-teal' : held ? 'border-dashed border-town-teal bg-town-teal-tint' : 'border-town-teal'
                    } ${shake === z.id ? 'motion-safe:animate-shake' : ''}`}
                  >
                    <span className="text-[12px] font-extrabold text-town-ink">{z.label}</span>
                    {got
                      ? <span className="rounded-full bg-town-teal px-3 py-0.5 text-[11px] font-extrabold text-white motion-safe:animate-pop">{got.label} ✓</span>
                      : <span className="text-[11px] font-bold text-town-muted">Drop here</span>}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-auto rounded-2xl border-2 border-[#F2D38A] bg-vn-box px-4 pb-3.5 pt-2.5">
            <p className="font-body text-[12.5px] font-extrabold text-town-ink">Quiz: Which is your take-home pay?</p>
            <div className="mt-2.5 grid grid-cols-3 gap-3">
              {QUIZ.map((q) => {
                const picked = quiz === q.value;
                const right = q.value === NET;
                return (
                  <button
                    key={q.value}
                    type="button"
                    onClick={() => answer(q.value)}
                    aria-pressed={picked}
                    className={`h-[38px] rounded-full border-2 font-body text-[14px] font-extrabold text-town-ink transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink motion-reduce:transition-none ${
                      picked && right ? 'border-town-status-green bg-[#DDF3E3]' : picked ? 'border-vn-alert bg-town-pink-tint' : 'border-town-teal bg-town-mint'
                    }`}
                  >
                    {peso(q.value)}{picked && (right ? ' ✓' : ' ✗')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </BankPanel>
  );
}
