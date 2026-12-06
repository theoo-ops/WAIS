import { useState } from 'react';
import { useSound } from '../../audio/SoundContext.jsx';
import { START_PASSWORD, checkPassword, securityHint } from '../../data/chapter5.js';
import { Icon } from '../../components/town.jsx';
import { BankPanel, CarlaTip, Chip, StatRow } from './Panel.jsx';

const BAR = { Weak: 'bg-[#F2A646]', Okay: 'bg-[#F7C95B]', Strong: 'bg-[#4CAF6A]' };
const RULES = [
  { id: 'length', label: '12+ characters' },
  { id: 'symbol', label: 'Symbol' },
  { id: 'common', label: 'Not common' },
];

/** 5-5: build a strong password, turn on 2-step verification and promise never to share the OTP. */
export default function Security({ wallet, onDone, onExit }) {
  const [pw, setPw] = useState(START_PASSWORD);
  const [twoStep, setTwoStep] = useState(false);
  const [otp, setOtp] = useState(false);
  const [checks, setChecks] = useState(0);
  const [passed, setPassed] = useState(false);

  const result = checkPassword(pw);
  const hint = securityHint(result, twoStep, otp);
  const account = !hint ? 'Safe' : result.met >= 2 || twoStep ? 'Safe-ish' : 'At risk';
  const tip = passed ? 'Your account is safe! Great job.' : hint ?? 'All set! Press Check.';

  const play = useSound();
  function check() {
    setChecks((c) => c + 1);
    play(hint ? 'bad' : 'good');
    if (hint) return;
    setPassed(true);
    setTimeout(() => onDone({ securityFirstTry: checks === 0 }), 900);
  }

  return (
    <BankPanel label="Chapter 5 · Security" ariaLabel="Chapter 5, security" wallet={wallet} onExit={onExit}>
      <StatRow stats={[`Strength: ${result.strength}`, `Rules met: ${result.met}/3`, `2-step: ${twoStep ? 'ON' : 'OFF'}`, `Account: ${account}`]} />
      <CarlaTip text={tip} />

      <div className="rounded-2xl border-2 border-[#CFE3F2] bg-town-field px-4 py-3">
        <label className="flex h-[46px] items-center gap-3 rounded-full border-2 border-town-ink bg-white px-4 focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-town-teal">
          <Icon.lock className="h-5 w-5 shrink-0 text-town-ink" />
          <span className="sr-only">Password</span>
          <input
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            disabled={passed}
            spellCheck={false}
            autoComplete="off"
            className="w-full bg-transparent font-body text-[17px] font-bold text-town-ink outline-none"
          />
        </label>
        <div className="relative mt-3 h-[26px] overflow-hidden rounded-full border-2 border-town-ink bg-[#E3E6EC]" role="meter" aria-valuemin={0} aria-valuemax={3} aria-valuenow={result.met} aria-label={`Password strength: ${result.strength}`}>
          <div className={`absolute inset-y-0 left-0 transition-[width] duration-300 motion-reduce:transition-none ${BAR[result.strength]}`} style={{ width: `${Math.max(14, (result.met / 3) * 100)}%` }} />
          <p className="relative grid h-full place-items-center font-body text-[12px] font-extrabold text-town-ink">Strength: {result.strength}</p>
        </div>
      </div>

      <ul className="grid grid-cols-3 gap-4" aria-label="Password rules">
        {RULES.map((r) => {
          const ok = result.rules[r.id];
          return (
            <li key={r.id} className={`grid h-[32px] place-items-center rounded-full border-2 font-body text-[12.5px] font-extrabold ${ok ? 'border-town-teal bg-town-teal-tint text-town-ink' : 'border-[#F4A6B4] bg-town-pink-tint text-[#C0394E]'}`}>
              <span>{ok ? '✓' : '✗'} {r.label}<span className="sr-only">{ok ? ', met' : ', not met'}</span></span>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto grid grid-cols-3 gap-4">
        <Chip aria-pressed={twoStep} disabled={passed} onClick={() => setTwoStep((v) => !v)} className={twoStep ? 'border-town-teal bg-town-teal text-white' : 'border-town-teal bg-white text-town-ink'}>
          2-step: {twoStep ? 'ON' : 'OFF'}
        </Chip>
        <Chip aria-pressed={otp} disabled={passed} onClick={() => setOtp((v) => !v)} className={otp ? 'border-[#8E7CC9] bg-[#C9BFEF] text-town-ink' : 'border-[#A99BD6] bg-[#E6E1F8] text-town-ink'}>
          {otp && '✓ '}Never share OTP
        </Chip>
        <Chip data-own-sound disabled={passed} onClick={check} className="border-[#D9505F] bg-town-coral text-white">
          Check
        </Chip>
      </div>
    </BankPanel>
  );
}
