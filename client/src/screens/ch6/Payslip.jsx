import { useEffect, useRef, useState } from 'react';
import { useSound } from '../../audio/SoundContext.jsx';
import {
  CONTRIBUTION_TABLE,
  DEDUCTIONS,
  GROSS,
  NET,
  PAYDAY_QUESTIONS,
  PAYSLIP_SECONDS,
  QUIZ,
  peso,
} from '../../data/chapter6.js';
import { Pill, TownCard } from '../../components/town.jsx';
import { BankPanel } from '../ch5/Panel.jsx';

const mmss = (s) => `00:${String(Math.max(0, s)).padStart(2, '0')}`;
const TOTAL = PAYDAY_QUESTIONS.length + 1; // the payslip lines plus the final net-pay question

/**
 * 6-4: one month's payslip (₱20,000), read top to bottom with the PH contribution table: SSS, PhilHealth,
 * Pag-IBIG, why the withholding tax is ₱0, then the take-home (Net) pay. Wrong picks add a mistake. When the timer
 * runs out the answers lock and every unanswered question counts as a mistake. Pause stops the clock.
 */
export default function Payslip({ wallet, onDone, onExit, hold = false }) {
  const [step, setStep] = useState(0); // 0..3 = payslip lines, 4 = final net-pay question
  const [secs, setSecs] = useState(PAYSLIP_SECONDS);
  const [timedOut, setTimedOut] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [picked, setPicked] = useState(null);
  const [msg, setMsg] = useState(null); // { text, good, key }
  const [shake, setShake] = useState(null);
  const [done, setDone] = useState(false);
  const [paused, setPaused] = useState(false);
  const answered = useRef(0); // questions answered correctly so far
  const mistakesRef = useRef(0);
  mistakesRef.current = mistakes;
  const locked = done || timedOut || paused;

  const play = useSound();
  // a tick for each of the last five seconds, then "time's up"
  useEffect(() => { if (!hold && !done && !timedOut && !paused && secs > 0 && secs <= 5) play('tick'); }, [secs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (timedOut) play('timeUp'); }, [timedOut]); // eslint-disable-line react-hooks/exhaustive-deps

  const isQuiz = step >= PAYDAY_QUESTIONS.length;
  const q = PAYDAY_QUESTIONS[step];

  // Countdown (waits while "Before you start" is open, while paused, and once finished)
  useEffect(() => {
    if (hold || done || timedOut || paused) return undefined;
    const id = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) { setTimedOut(true); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [hold, done, timedOut, paused]);

  // Time's up: answers lock, every unanswered question counts as a mistake, then on to the Result screen.
  useEffect(() => {
    if (!timedOut || done) return undefined;
    const final = mistakesRef.current + (TOTAL - answered.current);
    setMistakes(final);
    setDone(true);
    setMsg({ text: "Time's up! Try again to finish your payslip.", good: false, key: Date.now() });
    const t = setTimeout(() => onDone({ mistakes: final, timedOut: true }), 1800); // a fail: 0 stars, Retry only
    return () => clearTimeout(t);
  }, [timedOut]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pause: the button, Escape or P, and automatically when the tab is hidden
  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === 'Escape' || e.key === 'p' || e.key === 'P') && !e.repeat && !hold && !done && !timedOut) setPaused((v) => !v);
    };
    const onHide = () => { if (document.hidden && !hold && !done && !timedOut) setPaused(true); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onHide);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide); };
  }, [hold, done, timedOut]);

  function wrong(val, text) {
    setMistakes((m) => m + 1);
    setShake(val);
    setTimeout(() => setShake(null), 400);
    setMsg({ text, good: false, key: Date.now() });
  }

  function pickAnswer(val) {
    if (locked || picked === q.answer) return;
    setPicked(val);
    play(val === q.answer ? 'good' : 'bad');
    if (val !== q.answer) { wrong(val, q.hint); return; }
    answered.current += 1;
    setMsg({ text: q.right, good: true, key: Date.now() });
    setTimeout(() => {
      setPicked(null);
      setStep((s) => s + 1);
    }, 650);
  }

  function pickNet(val) {
    if (locked) return;
    setPicked(val);
    play(val === NET ? 'good' : 'bad');
    if (val !== NET) { wrong(val, `Not quite. ${QUIZ.find((x) => x.value === val).why}`); return; }
    answered.current += 1;
    setDone(true);
    setMsg({ text: `Right! ${peso(NET)} is your take-home pay.`, good: true, key: Date.now() });
    setTimeout(() => onDone({ mistakes: mistakesRef.current }), 1000);
  }

  const choiceClass = (active, right, val) => `${
    active && right ? 'border-town-status-green bg-[#DDF3E3]' : active ? 'border-vn-alert bg-town-pink-tint' : 'border-town-teal bg-white hover:bg-town-mint'
  } ${shake === val ? 'motion-safe:animate-shake' : ''}`;

  return (
    <>
      <BankPanel
        label="Chapter 6 · Payslip & Taxes"
        ariaLabel="Chapter 6, payslip and contribution table"
        wallet={wallet}
        onExit={onExit}
        onPause={!done && !timedOut && !hold ? () => setPaused((v) => !v) : undefined}
        paused={paused}
        sky
      >
        {msg && (
          <p key={msg.key} role="status" className={`absolute inset-x-0 -top-[54px] z-20 mx-auto w-fit whitespace-nowrap rounded-full border-2 px-5 py-1.5 font-display text-[15px] font-bold text-town-ink shadow-card motion-safe:animate-pop ${msg.good ? 'border-town-status-green bg-[#DDF3E3]' : 'border-vn-alert bg-town-pink-tint'}`}>
            {msg.text}
          </p>
        )}

        {/* Top status bar */}
        <div className="flex items-center gap-3">
          <span className={`rounded-full border-2 px-4 py-1 font-display text-[14px] font-extrabold ${secs <= 10 ? 'border-vn-alert bg-town-pink-tint text-[#B3262B]' : 'border-town-teal bg-town-mint text-town-ink'}`}>
            Timer: {mmss(secs)}
          </span>
          <span className="rounded-full border-2 border-town-teal bg-white px-4 py-1 font-display text-[14px] font-extrabold text-town-ink">
            Question {Math.min(step + 1, TOTAL)} of {TOTAL}
          </span>
          <span className="ml-auto rounded-full border-2 border-[#EBCB72] bg-town-butter px-4 py-1 font-display text-[14px] font-extrabold text-town-ink">
            Mistakes: {mistakes}
          </span>
        </div>

        <div className="flex flex-1 gap-4 overflow-hidden">
          {/* Left: PH Contribution Table (employee share) */}
          <div className="flex w-[440px] shrink-0 flex-col rounded-2xl border-2 border-town-teal bg-white p-3">
            <p className="flex h-[28px] items-center justify-between rounded-lg bg-[#4E9F6B] px-3 font-body text-[11px] font-extrabold uppercase tracking-wide text-white">
              <span>PH Contribution Table (Employee Share)</span>
              <span className="normal-case tracking-normal">Reference</span>
            </p>

            <table className="mt-2 w-full border-collapse text-center font-body text-[11.5px]">
              <thead>
                <tr className="border-b-2 border-town-teal/40 text-town-muted">
                  <th className="py-1 text-left font-extrabold">Salary</th>
                  <th className="py-1 font-extrabold">SSS</th>
                  <th className="py-1 font-extrabold">PhilHealth</th>
                  <th className="py-1 font-extrabold">Pag-IBIG</th>
                  <th className="bg-town-mint/70 py-1 font-extrabold leading-tight">Taxable<br />income</th>
                  <th className="py-1 font-extrabold">Tax</th>
                </tr>
              </thead>
              <tbody>
                {CONTRIBUTION_TABLE.map((row) => (
                  <tr key={row.salary} className="border-b border-[#E3E6EC] font-bold text-town-ink last:border-none">
                    <td className="py-[7px] text-left font-extrabold">{peso(row.salary)}</td>
                    <td className="py-[7px]">{peso(row.sss)}</td>
                    <td className="py-[7px]">{peso(row.philhealth)}</td>
                    <td className="py-[7px]">{peso(row.pagibig)}</td>
                    <td className="bg-town-mint/70 py-[7px]">{peso(row.taxable)}</td>
                    <td className="py-[7px]">{peso(row.tax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-auto rounded-xl bg-town-mint px-3 py-1 text-center font-body text-[10.5px] font-extrabold leading-snug text-town-ink">
              <p>Taxable income = salary − SSS − PhilHealth − Pag-IBIG</p>
              <p>Tax is ₱0 up to ₱20,833 · Pag-IBIG caps at ₱200</p>
            </div>
          </div>

          {/* Right: the current payslip line, or the final Net Pay question */}
          <div className="flex flex-1 flex-col justify-between rounded-2xl border-2 border-[#F2D38A] bg-vn-box p-4">
            {!isQuiz ? (
              <>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-town-teal px-3 py-0.5 font-body text-[11px] font-extrabold uppercase text-white">{q.label}</span>
                    <span className="font-body text-[11.5px] font-extrabold text-town-muted">Pays for: {q.purpose}</span>
                  </div>
                  <p className="mt-3 font-display text-[20px] font-extrabold leading-snug text-town-ink">{q.prompt}</p>
                  <p className="mt-1 font-body text-[14px] font-bold text-town-muted">{q.ask}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {q.choices.map(({ value, label }) => {
                    const active = picked === value;
                    const right = value === q.answer;
                    return (
                      <button
                        key={value}
                        type="button"
                        data-own-sound
                        disabled={done || timedOut}
                        onClick={() => pickAnswer(value)}
                        className={`min-h-[48px] rounded-2xl border-2 px-2.5 py-1 font-display font-extrabold leading-tight text-town-ink transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none ${label ? 'text-[13.5px]' : 'text-[19px]'} ${choiceClass(active, right, value)}`}
                      >
                        {label ?? peso(value)}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div>
                  <span className="rounded-full bg-[#4E9F6B] px-3 py-0.5 font-body text-[11px] font-extrabold uppercase text-white">Final Question · Month 1 Payslip</span>
                  <div className="mt-2 rounded-xl border-2 border-town-teal bg-white px-3 py-2 font-body text-[12px] font-bold text-town-ink">
                    <div className="flex justify-between font-extrabold"><span>Gross pay</span><span>{peso(GROSS)}</span></div>
                    <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-town-muted">
                      {DEDUCTIONS.map((d) => <span key={d.id}>{d.label}: −{peso(d.amount)}</span>)}
                    </div>
                  </div>
                  <p className="mt-2.5 font-display text-[17px] font-extrabold text-town-ink">Which is your take-home (Net) pay?</p>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {QUIZ.map((opt) => {
                    const active = picked === opt.value;
                    const right = opt.value === NET;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        data-own-sound
                        disabled={done || timedOut}
                        onClick={() => pickNet(opt.value)}
                        className={`h-[44px] rounded-full border-2 font-display text-[16px] font-extrabold text-town-ink transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none ${choiceClass(active, right, opt.value)}`}
                      >
                        {peso(opt.value)}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </BankPanel>

      {/* Paused: the clock stops and the questions are covered, so nobody reads ahead */}
      {paused && (
        <div className="absolute inset-0 z-40 grid place-items-center bg-town-ink/45 backdrop-blur-[3px] motion-safe:animate-fade" role="dialog" aria-modal="true" aria-label="Paused">
          <TownCard className="flex w-[340px] flex-col items-center gap-4 px-8 py-7 text-center">
            <h2 className="font-display text-[32px] font-extrabold leading-none text-town-ink">Paused</h2>
            <p className="font-body text-[14px] font-semibold text-town-muted">The timer is stopped. Take your time.</p>
            <div className="flex gap-3">
              <Pill tone="orange" autoFocus className="h-[40px] min-w-[120px] text-[18px] font-extrabold" onClick={() => setPaused(false)}>Resume</Pill>
              <Pill tone="coral" className="h-[40px] min-w-[120px] text-[18px] font-extrabold" onClick={onExit}>Exit</Pill>
            </div>
          </TownCard>
        </div>
      )}
    </>
  );
}
