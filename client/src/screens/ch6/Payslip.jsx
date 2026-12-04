import { useEffect, useState } from 'react';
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
import { BankPanel } from '../ch5/Panel.jsx';

const mmss = (s) => `00:${String(Math.max(0, s)).padStart(2, '0')}`;

/**
 * 6-4: Read the PH contribution table under a timer, pick the matching deduction amounts for each salary,
 * then choose the final take-home (Net) pay. Wrong picks (or running out of time) add to mistakes.
 */
export default function Payslip({ wallet, onDone, onExit, hold = false }) {
  const [step, setStep] = useState(0); // 0..3 = table questions, 4 = final net-pay quiz
  const [secs, setSecs] = useState(PAYSLIP_SECONDS);
  const [timedOut, setTimedOut] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [picked, setPicked] = useState(null);
  const [msg, setMsg] = useState(null); // { text, good, key }
  const [shake, setShake] = useState(null);
  const [done, setDone] = useState(false);

  const play = useSound();
  // a tick for each of the last five seconds, then "time's up"
  useEffect(() => { if (!hold && !done && !timedOut && secs > 0 && secs <= 5) play('tick'); }, [secs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (timedOut) play('timeUp'); }, [timedOut]); // eslint-disable-line react-hooks/exhaustive-deps

  const isQuiz = step >= PAYDAY_QUESTIONS.length;
  const q = PAYDAY_QUESTIONS[step];

  // Countdown timer (pauses while "Before you start" is open or once finished)
  useEffect(() => {
    if (hold || done || timedOut) return undefined;
    const id = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) {
          setTimedOut(true);
          setMistakes((m) => m + 1);
          setMsg({ text: "Time's up! Finish the remaining questions to complete.", good: false, key: Date.now() });
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [hold, done, timedOut]);

  function pickAmount(val) {
    if (done || picked === q.answer) return;
    setPicked(val);
    play(val === q.answer ? 'good' : 'bad');
    if (val === q.answer) {
      setMsg({ text: `Correct! ${peso(val)} goes to ${q.purpose.toLowerCase()}.`, good: true, key: Date.now() });
      setTimeout(() => {
        setPicked(null);
        setStep((s) => s + 1);
      }, 650);
    } else {
      setMistakes((m) => m + 1);
      setShake(val);
      setTimeout(() => setShake(null), 400);
      setMsg({ text: `Not quite! Check the ${peso(q.salary)} row under ${q.label}.`, good: false, key: Date.now() });
    }
  }

  function pickNet(val) {
    if (done) return;
    setPicked(val);
    const opt = QUIZ.find((x) => x.value === val);
    play(val === NET ? 'good' : 'bad');
    if (val === NET) {
      setDone(true);
      setMsg({ text: `Right! ${peso(NET)} is your take-home pay.`, good: true, key: Date.now() });
      setTimeout(() => onDone({ mistakes }), 1000);
    } else {
      setMistakes((m) => m + 1);
      setShake(val);
      setTimeout(() => setShake(null), 400);
      setMsg({ text: `Not quite. ${opt.why}`, good: false, key: Date.now() });
    }
  }

  return (
    <BankPanel label="Chapter 6 · Payslip & Taxes" ariaLabel="Chapter 6, payslip and contribution table" wallet={wallet} onExit={onExit} sky>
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
          Question {Math.min(step + 1, PAYDAY_QUESTIONS.length + 1)} of {PAYDAY_QUESTIONS.length + 1}
        </span>
        <span className="ml-auto rounded-full border-2 border-[#EBCB72] bg-town-butter px-4 py-1 font-display text-[14px] font-extrabold text-town-ink">
          Mistakes: {mistakes}
        </span>
      </div>

      <div className="flex flex-1 gap-4 overflow-hidden">
        {/* Left: PH Contribution Table */}
        <div className="flex w-[440px] shrink-0 flex-col rounded-2xl border-2 border-town-teal bg-white p-3">
          <p className="flex h-[28px] items-center justify-between rounded-lg bg-[#4E9F6B] px-3 font-body text-[11px] font-extrabold uppercase tracking-wide text-white">
            <span>PH Contribution Table</span>
            <span className="normal-case tracking-normal">Reference</span>
          </p>

          <table className="mt-2.5 w-full border-collapse text-center font-body text-[12px]">
            <thead>
              <tr className="border-b-2 border-town-teal/40 text-town-muted">
                <th className="py-1.5 text-left font-extrabold">Salary</th>
                <th className="py-1.5 font-extrabold">SSS</th>
                <th className="py-1.5 font-extrabold">PhilHealth</th>
                <th className="py-1.5 font-extrabold">Pag-IBIG</th>
                <th className="py-1.5 font-extrabold">Tax</th>
              </tr>
            </thead>
            <tbody>
              {CONTRIBUTION_TABLE.map((row) => (
                <tr key={row.salary} className="border-b border-[#E3E6EC] font-bold text-town-ink last:border-none">
                  <td className="py-2.5 text-left font-extrabold">{peso(row.salary)}</td>
                  <td className="py-2.5">{peso(row.sss)}</td>
                  <td className="py-2.5">{peso(row.philhealth)}</td>
                  <td className="py-2.5">{peso(row.pagibig)}</td>
                  <td className="py-2.5">{peso(row.tax)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-auto rounded-xl bg-town-mint px-3 py-1.5 text-center font-body text-[11px] font-extrabold text-town-ink">
            Tip: Pag-IBIG employee share caps at ₱200!
          </p>
        </div>

        {/* Right: Active question or final Net Pay quiz */}
        <div className="flex flex-1 flex-col justify-between rounded-2xl border-2 border-[#F2D38A] bg-vn-box p-4">
          {!isQuiz ? (
            <>
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-town-teal px-3 py-0.5 font-body text-[11px] font-extrabold uppercase text-white">
                    {q.label}
                  </span>
                  <span className="font-body text-[11.5px] font-extrabold text-town-muted">
                    Pays for: {q.purpose}
                  </span>
                </div>
                <p className="mt-3 font-display text-[20px] font-extrabold leading-snug text-town-ink">
                  Your monthly salary is {peso(q.salary)}.
                </p>
                <p className="mt-1 font-body text-[14px] font-bold text-town-muted">
                  How much is your <strong className="text-town-ink">{q.label}</strong> contribution?
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {q.choices.map((val) => {
                  const active = picked === val;
                  const right = val === q.answer;
                  return (
                    <button
                      key={val}
                      type="button"
                      data-own-sound
                      onClick={() => pickAmount(val)}
                      className={`h-[48px] rounded-2xl border-2 font-display text-[19px] font-extrabold text-town-ink transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink motion-reduce:transition-none ${
                        active && right ? 'border-town-status-green bg-[#DDF3E3]' : active ? 'border-vn-alert bg-town-pink-tint' : 'border-town-teal bg-white hover:bg-town-mint'
                      } ${shake === val ? 'motion-safe:animate-shake' : ''}`}
                    >
                      {peso(val)}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div>
                <span className="rounded-full bg-[#4E9F6B] px-3 py-0.5 font-body text-[11px] font-extrabold uppercase text-white">
                  Final Question · Month 1 Payslip
                </span>
                <div className="mt-2 rounded-xl border-2 border-town-teal bg-white px-3 py-2 font-body text-[12px] font-bold text-town-ink">
                  <div className="flex justify-between font-extrabold"><span>Gross pay</span><span>{peso(GROSS)}</span></div>
                  <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-town-muted">
                    {DEDUCTIONS.map((d) => <span key={d.id}>{d.label}: −{peso(d.amount)}</span>)}
                  </div>
                </div>
                <p className="mt-2.5 font-display text-[17px] font-extrabold text-town-ink">
                  Which is your take-home (Net) pay?
                </p>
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
                      onClick={() => pickNet(opt.value)}
                      className={`h-[44px] rounded-full border-2 font-display text-[16px] font-extrabold text-town-ink transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink motion-reduce:transition-none ${
                        active && right ? 'border-town-status-green bg-[#DDF3E3]' : active ? 'border-vn-alert bg-town-pink-tint' : 'border-town-teal bg-town-mint'
                      } ${shake === opt.value ? 'motion-safe:animate-shake' : ''}`}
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
  );
}