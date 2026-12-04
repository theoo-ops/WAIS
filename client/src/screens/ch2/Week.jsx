import { useState } from 'react';
import { ENVELOPES, ENV_BY_ID, WEEK, weekOptions } from '../../data/chapter2.js';
import { BagButton, CountTo, Icon, Pill, TownCard } from '../../components/town.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';
import { useSound } from '../../audio/SoundContext.jsx';

/** Options for a day, with a free fallback if nothing on the list is affordable (the rule itself is weekOptions in @wais/core). */
function optionsFor(ev, bal) {
  return weekOptions(ev, bal).map((o) => {
    if (o.skip) return { ...o, title: 'Skip it', sub: 'Not enough money, ₱0' };
    if (!o.from) return o;
    const env = ENV_BY_ID[o.from];
    return { ...o, title: `Pay from ${env.label}`, sub: `₱${ev.cost} from ${env.label}`, why: `Not enough in ${env.label}!` };
  });
}

/** 2-5: one event per day; pick which envelope pays. */
export default function Week({ start, onFinish, onExit }) {
  const [bal, setBal] = useState(start);
  const [day, setDay] = useState(0);
  const [log, setLog] = useState([]);
  const [busy, setBusy] = useState(false);
  const [floats, setFloats] = useState([]);
  const [announce, setAnnounce] = useState(`Day 1. ${WEEK[0].title}.`);
  const ev = WEEK[day];
  const total = Object.values(bal).reduce((a, b) => a + b, 0);
  const options = optionsFor(ev, bal);
  const EventIcon = Icon[ev.icon];
  const play = useSound();

  function choose(opt) {
    if (busy || !opt.ok) return;
    setBusy(true);
    let next = bal;
    if (opt.from && ev.cost) {
      next = { ...bal, [opt.from]: bal[opt.from] - ev.cost };
      setBal(next);
      play('coin');
      setFloats((f) => [...f, { id: Date.now(), env: opt.from, text: `-₱${ev.cost}` }]);
      setAnnounce(`Paid ₱${ev.cost} from ${ENV_BY_ID[opt.from].label}. ${ENV_BY_ID[opt.from].label} has ₱${next[opt.from]} left. Total ₱${total - ev.cost}.`);
    } else if (!ev.last) {
      setAnnounce(`${opt.title}. No money spent.`);
    }
    const nextLog = [...log, { day: ev.day, title: ev.title, from: ev.cost ? opt.from : null, cost: opt.from ? ev.cost : 0 }];
    setLog(nextLog);
    setTimeout(() => {
      if (ev.last) return onFinish({ start, end: next, log: nextLog });
      setDay((d) => d + 1);
      setAnnounce(`Day ${ev.day + 1}. ${WEEK[day + 1].title}.`);
      setBusy(false);
    }, 600);
  }

  const bagItems = ENVELOPES.map((e) => ({ label: e.label, value: `₱${bal[e.id]}` }));

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Plan the week">
      <SkyFrame />
      <h2 className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">Chapter 2: Week</h2>
      <BagButton wallet={total} items={bagItems} heading="Envelopes" className="right-6 top-3.5" />

      <TownCard className="absolute left-[29px] top-[70px] h-[384px] w-[902px] px-5 pt-3">
        {/* Day tabs */}
        <ol className="flex gap-2" aria-label="Days of the week">
          {WEEK.map((d, i) => {
            const state = i < day ? 'done' : i === day ? 'now' : 'later';
            return (
              <li
                key={d.day}
                aria-current={state === 'now' ? 'step' : undefined}
                className={`grid h-[30px] flex-1 place-items-center rounded-full border-2 pt-0.5 font-display text-[14px] font-bold leading-none text-town-ink ${
                  state === 'done' ? 'border-town-teal bg-town-teal-tint' : state === 'now' ? 'border-town-ink bg-town-orange' : 'border-town-teal bg-white opacity-80'
                }`}
              >
                <span>{state === 'done' && <Icon.check className="mr-1 inline h-3 w-3 align-[-1px]" />}Day {d.day}<span className="sr-only">{state === 'done' ? ', done' : state === 'later' ? ', coming up' : ', today'}</span></span>
              </li>
            );
          })}
        </ol>

        {/* Event card */}
        <div key={day} className="mx-auto mt-2.5 flex h-[128px] w-[720px] flex-col items-center justify-center rounded-2xl bg-env-peach text-center motion-safe:animate-pop">
          <span className={`grid h-8 w-8 place-items-center rounded-full border-2 border-town-ink ${ev.surprise ? 'bg-vn-alert text-white' : 'bg-town-orange text-town-ink'}`}><EventIcon className="h-4 w-4" /></span>
          <p className="mt-1 font-body text-[11px] font-bold text-town-muted">Day {ev.day} event</p>
          <h3 className="font-display text-[19px] font-bold leading-tight text-town-ink">{ev.title}</h3>
          <p className="font-body text-[13px] font-bold text-town-ink">{ev.text}</p>
          {ev.cost > 0 && <p className="font-display text-[15px] font-bold leading-tight text-vn-alert">-₱{ev.cost}</p>}
        </div>

        {/* Choices */}
        <div className="mt-2.5 grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
          {options.map((o) => (
            <div key={o.title} className="group relative">
              <button
                type="button"
                disabled={!o.ok || busy}
                data-own-sound={o.from && ev.cost ? true : undefined} // paying makes a coin sound instead of the press pop
                onClick={() => choose(o)}
                className="flex h-[54px] w-full flex-col items-center justify-center rounded-xl bg-town-teal text-white shadow-btn transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-btn-press focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none disabled:hover:translate-y-0 motion-reduce:transition-none"
                aria-describedby={o.ok ? undefined : `why-${o.from}`}
              >
                <span className="font-display text-[16px] font-bold leading-tight">{o.title}</span>
                <span className="font-body text-[12px] font-bold opacity-95">{o.sub}</span>
              </button>
              {!o.ok && (
                <span id={`why-${o.from}`} className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-2 py-0.5 font-body text-[11px] font-bold text-town-ink opacity-0 transition-opacity group-hover:opacity-100">
                  {o.why}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Balances */}
        <div className="mt-2.5 flex justify-between font-body text-[13px] font-extrabold text-town-ink">
          <span>Envelope balances</span>
          <span>Total ₱<CountTo value={total} /></span>
        </div>
        <ul className="mt-1.5 grid grid-cols-4 gap-2">
          {ENVELOPES.map((e) => (
            <li key={e.id} className={`relative rounded-[10px] border-2 px-3 py-1.5 ${e.tint} ${e.edge}`}>
              <p className="font-body text-[12px] font-bold text-town-ink">{e.label}</p>
              <p className="font-display text-[18px] font-extrabold leading-none text-town-ink">₱<CountTo value={bal[e.id]} /></p>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/80">
                <span className={`block h-full rounded-full ${e.fill} transition-[width] duration-500`} style={{ width: `${start[e.id] ? (bal[e.id] / start[e.id]) * 100 : 0}%` }} />
              </span>
              {floats.filter((f) => f.env === e.id).map((f) => (
                <span
                  key={f.id}
                  aria-hidden
                  onAnimationEnd={() => setFloats((all) => all.filter((x) => x.id !== f.id))}
                  className="absolute right-3 top-1 font-display text-[16px] font-extrabold text-vn-alert motion-safe:animate-rise motion-reduce:hidden"
                >
                  {f.text}
                </span>
              ))}
            </li>
          ))}
        </ul>
      </TownCard>

      <p className="sr-only" aria-live="polite">{announce}</p>
      <Pill tone="coral" className="absolute bottom-6 right-6 h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
    </section>
  );
}
