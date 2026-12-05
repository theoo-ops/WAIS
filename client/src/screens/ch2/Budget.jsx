import { useEffect, useRef, useState } from 'react';
import { BUDGET_STEP, EMPTY_ENVELOPES, ENVELOPES, NUDGE_AFTER_MS } from '../../data/chapter2.js';
import { BagButton, Pill, TownCard } from '../../components/town.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';
import { EnvelopeGlyph } from './HomeIntro.jsx';
import { useSound } from '../../audio/SoundContext.jsx';

const TRACK_W = 590;
const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

/**
 * Linked envelope slider. Its full width is the whole allowance; it can't go past
 * what's left plus its own value. Steps of ₱10, but it can always reach its exact max.
 */
function EnvelopeSlider({ env, value, max, total, active, onChange, onActive }) {
  const trackRef = useRef(null);
  const clamp = (v) => Math.max(0, Math.min(max, v));

  function fromPointer(e) {
    const r = trackRef.current.getBoundingClientRect();
    const raw = ((e.clientX - r.left) / r.width) * total;
    const snapped = Math.round(raw / BUDGET_STEP) * BUDGET_STEP;
    onChange(raw >= max - BUDGET_STEP / 2 ? max : clamp(snapped));
  }

  function onKey(e) {
    const map = { ArrowRight: BUDGET_STEP, ArrowUp: BUDGET_STEP, ArrowLeft: -BUDGET_STEP, ArrowDown: -BUDGET_STEP, PageUp: 50, PageDown: -50 };
    if (e.key in map) { e.preventDefault(); onChange(clamp(value + map[e.key])); }
    else if (e.key === 'Home') { e.preventDefault(); onChange(0); }
    else if (e.key === 'End') { e.preventDefault(); onChange(max); }
  }

  const left = total ? (value / total) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className={`flex h-[34px] w-[150px] shrink-0 items-center gap-2 rounded-full border-2 px-3 ${env.tint} ${env.edge} ${active ? 'motion-safe:animate-pulse' : ''}`}>
        <span className={`grid h-5 w-7 place-items-center rounded ${env.fill}`}><EnvelopeGlyph className="h-3 w-4" /></span>
        <span className="font-display text-[15px] font-bold leading-none text-town-ink">{env.label}</span>
      </span>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={`${env.label} envelope`}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`₱${value} for ${env.label}`}
        onKeyDown={onKey}
        onFocus={onActive}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); onActive(); fromPointer(e); }}
        onPointerMove={(e) => { if (e.buttons) fromPointer(e); }}
        className="group relative h-[34px] shrink-0 cursor-pointer touch-none rounded-full focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink"
        style={{ width: TRACK_W }}
      >
        <span className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#E3E6EC]" />
        <span className={`absolute left-0 top-1/2 h-2 -translate-y-1/2 rounded-full ${env.fill}`} style={{ width: `${left}%` }} />
        <span
          className="absolute top-1/2 h-[22px] w-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] bg-white shadow-[0_2px_4px_rgba(31,42,68,.2)] transition-transform group-active:scale-110"
          style={{ left: `${left}%`, borderColor: env.edgeHex }}
        />
      </div>

      <span className="grid h-[30px] w-[86px] shrink-0 place-items-center rounded-full border-2 border-town-ink/40 bg-white pt-0.5 font-display text-[15px] font-bold leading-none text-town-ink">
        ₱{value}
      </span>
    </div>
  );
}

/** 2-4: split the allowance into the four envelopes. */
export default function Budget({ allowance, initial, onSubmit, onExit }) {
  const [env, setEnv] = useState(initial || EMPTY_ENVELOPES);
  const [active, setActive] = useState(null);
  const [announce, setAnnounce] = useState('');
  const [nudge, setNudge] = useState(false);
  const used = Object.values(env).reduce((a, b) => a + b, 0);
  const left = allowance - used;
  const complete = left === 0;
  const play = useSound();
  const wasComplete = useRef(complete);
  // a chime the moment every peso is in an envelope
  useEffect(() => {
    if (complete && !wasComplete.current) play('good');
    wasComplete.current = complete;
  }, [complete]); // eslint-disable-line react-hooks/exhaustive-deps

  // Gentle nudge after 10s without a change, until everything is allocated
  useEffect(() => {
    setNudge(false);
    if (complete) return undefined;
    const t = setTimeout(() => setNudge(true), NUDGE_AFTER_MS);
    return () => clearTimeout(t);
  }, [env, complete]);

  function change(id, value) {
    if (value === env[id]) return;
    const next = { ...env, [id]: value };
    setEnv(next);
    // a soft tick per step, rising in pitch as the allowance fills up
    play('allocate', { fill: allowance ? Object.values(next).reduce((a, b) => a + b, 0) / allowance : 0 });
    const nextLeft = allowance - Object.values(next).reduce((a, b) => a + b, 0);
    setAnnounce(`₱${value} for ${ENVELOPES.find((e) => e.id === id).label}. ₱${nextLeft} left.`);
  }

  const needs = env.food + env.transport;
  const split = { needs: pct(needs, allowance), wants: pct(env.fun, allowance), savings: pct(env.savings, allowance) };
  const bagItems = ENVELOPES.map((e) => ({ label: e.label, value: `₱${env[e.id]}` }));

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Plan your budget">
      <SkyFrame />
      <h2 className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">Chapter 2: Budget</h2>
      <BagButton wallet={allowance} items={bagItems} heading="Envelopes" className="right-6 top-3.5" />

      <TownCard className="absolute left-[29px] top-[70px] h-[384px] w-[902px] px-5 pt-3">
        {/* Allowance */}
        <p className="flex h-[42px] w-[652px] items-center gap-2 rounded-full border-2 border-[#E8C27A] bg-town-butter px-5 font-body text-[15px] font-bold text-town-ink">
          Allowance to allocate
          <span className="ml-2 font-display text-[19px] font-extrabold leading-none">₱{left}</span>
          <span className="font-extrabold">left of ₱{allowance}</span>
        </p>

        {/* Sliders */}
        <div className="mt-3 flex flex-col gap-2">
          {ENVELOPES.map((e) => (
            <EnvelopeSlider
              key={e.id}
              env={e}
              value={env[e.id]}
              max={left + env[e.id]}
              total={allowance}
              active={active === e.id}
              onActive={() => setActive(e.id)}
              onChange={(v) => change(e.id, v)}
            />
          ))}
        </div>

        {/* 50/30/20 guide + submit */}
        <div className="mt-4 flex items-start gap-6">
          <div className="w-[652px] rounded-[14px] border-2 border-town-teal bg-town-mint px-4 py-3">
            <p className="font-body text-[14px] font-extrabold text-town-ink">
              50/30/20 guide <span className="ml-2 font-bold">Needs 50% · Wants 30% · Savings 20%</span>
            </p>
            <div className="relative mt-2 flex h-2.5 overflow-hidden rounded-full bg-[#DDE3EA]" aria-hidden>
              <span className="h-full bg-env-food transition-[width] duration-200" style={{ width: `${pct(env.food, allowance)}%` }} />
              <span className="h-full bg-env-transport transition-[width] duration-200" style={{ width: `${pct(env.transport, allowance)}%` }} />
              <span className="h-full bg-env-fun transition-[width] duration-200" style={{ width: `${pct(env.fun, allowance)}%` }} />
              <span className="h-full bg-env-savings transition-[width] duration-200" style={{ width: `${pct(env.savings, allowance)}%` }} />
              <i className="absolute left-1/2 top-0 h-full w-0.5 bg-town-ink/60" />
              <i className="absolute left-[80%] top-0 h-full w-0.5 bg-town-ink/60" />
            </div>
            <p className="mt-2 font-body text-[13px] font-bold text-town-ink">
              Your split: Needs {split.needs}% · Wants {split.wants}% · Savings {split.savings}%
            </p>
            <p className={`font-body text-[13px] font-extrabold ${complete ? 'text-town-status-green' : 'text-vn-alert'}`}>
              {complete ? `All ₱${allowance} is in envelopes!` : `₱${left} is still not in an envelope.`}
            </p>
          </div>

          <div className="group relative mt-6">
            <Pill tone="orange" disabled={!complete} aria-describedby={complete ? undefined : 'submit-hint'} className="h-[46px] min-w-[170px] text-[20px] font-extrabold" onClick={() => onSubmit(env)}>
              Submit
            </Pill>
            {!complete && (
              <span id="submit-hint" className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-2 py-0.5 font-body text-[11px] font-bold text-town-ink opacity-0 transition-opacity group-hover:opacity-100">
                Put all your money in envelopes first
              </span>
            )}
          </div>
        </div>
      </TownCard>

      {nudge && (
        <p role="status" className="absolute left-1/2 top-[30px] z-20 -translate-x-1/2 rounded-full border-2 border-town-ink bg-white px-4 py-1 font-body text-[13px] font-bold text-town-ink shadow-card motion-safe:animate-fade">
          Try 50% Needs, 30% Wants, 20% Savings.
        </p>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>

      <Pill tone="coral" className="absolute bottom-6 right-6 h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
    </section>
  );
}
