import { useEffect, useState } from 'react';
import { useSound } from '../../audio/SoundContext.jsx';
import { GOALS, WEEKLY, WEEKS } from '../../data/chapter5.js';
import { Icon, Pill } from '../../components/town.jsx';
import { BankPanel, CarlaTip, Chip, StatRow } from './Panel.jsx';

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * 5-4: pick a goal and a weekly amount, then watch four weeks of saving play out.
 * "Skip 1 week?" previews the result of missing one week.
 */
export default function Saving({ wallet, onDone, onExit }) {
  const [goalId, setGoalId] = useState(null);
  const [weekly, setWeekly] = useState(WEEKLY.start);
  const [skip, setSkip] = useState(false);
  const [phase, setPhase] = useState('plan'); // plan | running | done | short
  const [weeksDone, setWeeksDone] = useState(0);
  const [saved, setSaved] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const goal = GOALS.find((g) => g.id === goalId);
  const target = goal?.target ?? 0;
  const planning = phase === 'plan';

  const play = useSound();
  useEffect(() => {
    if (phase !== 'running') return undefined;
    if (weeksDone === WEEKS) {
      const reached = saved >= target;
      play(reached ? 'good' : 'bad');
      setPhase(reached ? 'done' : 'short');
      return undefined;
    }
    const t = setTimeout(() => { play('coin'); setWeeksDone((w) => w + 1); setSaved((s) => s + weekly); }, reduceMotion() ? 0 : 650);
    return () => clearTimeout(t);
  }, [phase, weeksDone, saved, target, weekly]);

  function start() {
    setSkip(false);
    setSaved(0);
    setWeeksDone(0);
    setAttempts((a) => a + 1);
    setPhase('running');
  }

  const nudgeWeekly = (delta) => {
    setWeekly((w) => Math.max(WEEKLY.min, Math.min(WEEKLY.max, w + delta)));
    setSkip(false);
  };

  const week = Math.min(weeksDone + (phase === 'running' ? 1 : 0), WEEKS) || 1;
  const projected = skip ? weekly * (WEEKS - 1) : weekly * WEEKS;
  const shown = planning ? projected : saved;
  const fill = target ? Math.min(1, shown / target) : 0;
  const enough = goal && projected >= target;

  let tip = 'Step 1: Pick a goal below. Step 2: Set your weekly savings.';
  if (goal && planning) {
    tip = skip
      ? `If you skip 1 week, you'll only save ₱${projected} instead of ₱${weekly * WEEKS}. Steady saving wins!`
      : enough
        ? `₱${weekly}/week × ${WEEKS} weeks = ₱${projected}. That hits your ₱${target} goal!`
        : `₱${weekly}/week × ${WEEKS} weeks = ₱${projected}. You need ₱${target - projected} more to reach ₱${target}.`;
  }
  if (phase === 'running') tip = `Week ${week}: you put ₱${weekly} into savings.`;
  if (phase === 'done') tip = "You reached your goal! Now let's keep your account safe.";
  if (phase === 'short') tip = `Almost! You're ₱${target - saved} short. Try a bigger weekly amount.`;

  const action = !goal
    ? { label: 'Pick a goal first', disabled: true }
    : phase === 'plan' ? { label: 'Start saving', disabled: weekly === 0, onClick: start }
      : phase === 'running' ? { label: 'Saving…', disabled: true }
        : phase === 'done' ? { label: 'Next: Security', onClick: () => onDone({ goalFirstTry: attempts === 1 }) }
          : { label: 'Try again', onClick: () => { setPhase('plan'); setSaved(0); setWeeksDone(0); } };

  return (
    <BankPanel label="Chapter 5 · Saving" ariaLabel="Chapter 5, saving" wallet={wallet} onExit={onExit}>
      <StatRow stats={[`Goal: ${goal?.label ?? '—'}`, `Week ${week} of ${WEEKS}`, `Saved: ₱${saved}`, `Target: ₱${target || '—'}`]} />
      <CarlaTip text={tip} />

      {/* Step 1: Pick a goal (with target prices shown) */}
      <div className="flex items-center gap-3">
        <span className="w-[96px] shrink-0 font-body text-[11px] font-extrabold uppercase tracking-wide text-town-muted">1. Pick a goal</span>
        {GOALS.map((g) => {
          const on = g.id === goalId;
          return (
            <Chip
              key={g.id}
              aria-pressed={on}
              disabled={!planning}
              onClick={() => setGoalId(g.id)}
              className={`min-w-[175px] ${on ? 'border-town-teal bg-town-teal text-white' : 'border-town-teal bg-white text-town-ink'}`}
            >
              {on && '✓ '}{g.label} · ₱{g.target}
            </Chip>
          );
        })}
      </div>

      {/* Step 2: Set weekly amount + live math + skip-a-week preview */}
      <div className="rounded-2xl border-2 border-[#CFE3F2] bg-town-field px-5 pb-3 pt-2.5">
        <div className="flex items-center gap-3">
          <p className="w-[122px] shrink-0 font-display text-[22px] font-extrabold leading-none text-town-ink">
            ₱{weekly} <span className="font-body text-[12px] font-bold text-town-muted">/ week</span>
          </p>
          <button
            type="button"
            aria-label="Decrease weekly amount"
            disabled={!planning || weekly <= WEEKLY.min}
            onClick={() => nudgeWeekly(-WEEKLY.step)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-town-teal bg-white font-display text-[18px] font-extrabold leading-none text-town-ink disabled:opacity-40"
          >
            −
          </button>
          <input
            type="range"
            min={WEEKLY.min}
            max={WEEKLY.max}
            step={WEEKLY.step}
            value={weekly}
            disabled={!planning}
            onChange={(e) => { setWeekly(Number(e.target.value)); setSkip(false); }}
            aria-label="Weekly savings amount"
            aria-valuetext={`₱${weekly} per week`}
            className="bank-range flex-1"
            style={{ '--fill': `${((weekly - WEEKLY.min) / (WEEKLY.max - WEEKLY.min)) * 100}%` }}
          />
          <button
            type="button"
            aria-label="Increase weekly amount"
            disabled={!planning || weekly >= WEEKLY.max}
            onClick={() => nudgeWeekly(WEEKLY.step)}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-town-teal bg-white font-display text-[18px] font-extrabold leading-none text-town-ink disabled:opacity-40"
          >
            +
          </button>
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-[#E0A23A] bg-town-gold text-town-ink"><Icon.peso className="h-4 w-4" /></span>
        </div>

        <div className="relative mt-2.5 h-[26px] overflow-hidden rounded-full border-2 border-town-ink bg-[#E3E6EC]" role="progressbar" aria-valuemin={0} aria-valuemax={target || 1} aria-valuenow={shown} aria-label="Savings progress">
          <div className={`absolute inset-y-0 left-0 transition-[width] duration-500 motion-reduce:transition-none ${skip ? 'bg-[#F4A6B4]' : 'bg-town-teal'}`} style={{ width: `${fill * 100}%` }} />
          <p className="relative grid h-full place-items-center font-body text-[12px] font-extrabold text-town-ink">
            {goal
              ? (planning
                ? `${skip ? `${WEEKS - 1} weeks (1 skipped)` : `${WEEKS} weeks`}: ₱${shown} / ₱${target} ${enough && !skip ? '✓' : ''}`
                : `₱${saved} of ₱${target} · Week ${week} of ${WEEKS}`)
              : 'Pick a goal above to see your 4-week total'}
          </p>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <span className="font-body text-[11.5px] font-bold text-town-muted">
            2. Slide or tap − / + to set how much you save each week
          </span>
          <button
            type="button"
            disabled={!goal || !planning}
            aria-pressed={skip}
            onClick={() => setSkip((s) => !s)}
            className={`rounded-full border-2 px-3 py-0.5 font-body text-[11.5px] font-extrabold transition-colors disabled:opacity-40 ${
              skip ? 'border-[#C0394E] bg-[#F4A6B4] text-town-ink' : 'border-[#F4A6B4] bg-town-pink-tint text-[#C0394E]'
            }`}
          >
            {skip ? '✓ Previewing 1 skipped week' : `What if you skip 1 week? (₱${weekly * (WEEKS - 1)})`}
          </button>
        </div>
      </div>

      {/* Single clear primary action */}
      <div className="mt-auto flex justify-end">
        <Pill tone="orange" disabled={action.disabled} onClick={action.onClick} className="h-[40px] min-w-[190px] text-[17px] font-extrabold">
          {action.label}
        </Pill>
      </div>
    </BankPanel>
  );
}