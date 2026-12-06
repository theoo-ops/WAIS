import { useEffect, useState } from 'react';
import { FLAGS } from '../../data/chapter3.js';
import { KuyaJun } from '../../components/Characters.jsx';
import { BagButton, Icon, Pill } from '../../components/town.jsx';
import { useSound } from '../../audio/SoundContext.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';

/**
 * An inline hotspot. Dashed orange on hover/focus (or as a starting hint), solid red with a flag once found.
 */
function Hot({ flag, found, hint, pulse, label, onFind, className = '', children }) {
  const isFound = found.includes(flag);
  return (
    <button
      type="button"
      data-hot
      data-own-sound
      aria-label={`${label}${isFound ? ', flagged' : ', tap to flag'}`}
      aria-pressed={isFound}
      onClick={() => onFind(flag)}
      className={`relative inline rounded-md px-0.5 text-left outline-2 outline-offset-1 transition-colors focus-visible:outline focus-visible:outline-dashed focus-visible:outline-town-orange ${
        isFound
          ? 'bg-vn-alert/10 outline outline-vn-alert'
          : `hover:outline hover:outline-dashed hover:outline-town-orange ${hint ? 'outline outline-dashed outline-town-orange' : 'underline decoration-town-ink/50 decoration-dotted decoration-2 underline-offset-4'}`
      } ${pulse && !isFound ? 'motion-safe:animate-pulse' : ''} ${className}`}
    >
      {children}
      {isFound && <Icon.flag className="absolute -right-2.5 -top-3.5 h-4 w-4 motion-safe:animate-pop" />}
    </button>
  );
}

/** 3-6: tap the suspicious parts of the email; they tick off the Red-Flag Checklist. */
export default function EmailInspect({ wallet, onDone, onExit }) {
  const [found, setFound] = useState([]);
  const play = useSound();
  const [message, setMessage] = useState(null); // { text, good }
  const [pulse, setPulse] = useState(false);
  const [triedOnce, setTriedOnce] = useState(false);
  const [shake, setShake] = useState(false);
  const [announce, setAnnounce] = useState('');

  useEffect(() => {
    if (!pulse) return undefined;
    const t = setTimeout(() => setPulse(false), 1200);
    return () => clearTimeout(t);
  }, [pulse]);

  useEffect(() => {
    if (!message?.soft) return undefined;
    const t = setTimeout(() => setMessage(null), 1400);
    return () => clearTimeout(t);
  }, [message]);

  function find(flag) {
    if (!found.includes(flag)) play('good');
    setFound((prev) => {
      if (prev.includes(flag)) return prev;
      const next = [...prev, flag];
      setAnnounce(`${FLAGS.find((f) => f.id === flag).label} found. Found ${next.length} of 4.`);
      return next;
    });
    setMessage(null);
  }

  function tapText(e) {
    if (e.target.closest('[data-hot]')) return;
    setShake(true);
    setTimeout(() => setShake(false), 420);
    setMessage({ text: 'Looks fine!', good: true, soft: true, id: Date.now() });
  }

  function submit() {
    play(found.length === FLAGS.length ? 'good' : 'bad');
    if (found.length === FLAGS.length) {
      setMessage({ text: 'Great eye, detective!', good: true });
      setAnnounce('Great eye, detective! All four red flags found.');
      setTimeout(() => onDone(found), 900);
      return;
    }
    if (triedOnce) return onDone(found);
    const left = FLAGS.length - found.length;
    setTriedOnce(true);
    setPulse(true);
    setMessage({ text: `Look again. ${left} more to find.`, good: false });
    setAnnounce(`Look again. ${left} more to find.`);
  }

  const hp = { found, pulse, onFind: find };

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Inspect the email">
      <SkyFrame />
      <h2 className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">Chapter 3: Phishing</h2>
      <BagButton wallet={wallet} items={[]} className="right-6 top-3.5" />

      {/* Email card */}
      <article
        onClick={tapText}
        className={`absolute left-[29px] top-[81px] h-[362px] w-[619px] cursor-default rounded-[18px] border-2 border-town-ink bg-white px-7 py-5 shadow-card ${shake ? 'motion-safe:animate-shake' : ''}`}
        aria-label="Email from SafeBank Support"
      >
        <p className="font-body text-[11px] font-extrabold uppercase tracking-wide text-town-muted">Inbox · 1 new message</p>
        <p className="mt-2 font-body text-[13px] font-bold text-town-ink">
          From:{' '}
          <Hot {...hp} flag="sender" label="Sender address" className="font-mono text-[12.5px]">
            SafeBank Support &lt;alerts@safebank-verify.xyz&gt;
          </Hot>
        </p>
        <p className="mt-2.5">
          <Hot {...hp} flag="deadline" label="Subject line" className="font-display text-[17px] font-bold leading-tight text-town-ink">
            URGENT: Your account is suspended
          </Hot>
        </p>
        <hr className="my-3 border-t-2 border-dashed border-[#E3E6EC]" />
        <p className="font-body text-[15px] font-bold leading-[1.6] text-town-ink">
          Dear customer, we noticed strange activity. Kindly verify{' '}
          <Hot {...hp} flag="grammar" hint label="Phrase: you're account">you&apos;re account</Hot>{' '}
          <Hot {...hp} flag="deadline" label="Deadline: within 24 hours">within 24 hours or it will be closed permanently</Hot>.
        </p>
        <p className="mt-4">
          <Hot {...hp} flag="link" label="Verify Now button and link" className="inline-flex items-center gap-2 py-0.5">
            <span className="rounded-lg border-2 border-town-orange bg-[#FDE3C2] px-3 py-1 font-display text-[14px] font-bold leading-none text-town-ink">Verify Now</span>
            <span className="font-mono text-[12.5px] text-cafe-link underline">http://safebank-verify.xyz/login</span>
          </Hot>
        </p>
        <p className="absolute bottom-5 left-7 font-body text-[12px] font-semibold text-town-muted">Tap the parts that look suspicious.</p>
      </article>

      {/* Checklist (gameplay mode) */}
      <div className="absolute left-[662px] top-[81px] h-[232px] w-[255px] rounded-[14px] border-[3px] border-town-teal bg-vn-box px-3.5 pb-3 pt-2.5 shadow-[0_6px_14px_rgba(31,42,68,.15)]">
        <div className="flex items-center gap-2">
          <span className="h-9 w-9 overflow-hidden rounded-full border-2 border-town-ink bg-[#C6D8EC]"><KuyaJun crop="avatar" className="h-full" /></span>
          <h3 className="font-display text-[16px] font-bold text-town-ink">Red-Flag Checklist</h3>
        </div>
        <ul className="mt-3 space-y-2.5" aria-label="Red flags">
          {FLAGS.map((f) => {
            const ok = found.includes(f.id);
            return (
              <li key={f.id} className="flex items-center gap-2.5 font-body text-[13px] font-extrabold text-town-ink">
                {ok
                  ? <Icon.flag className="h-5 w-5 motion-safe:animate-pop" />
                  : <span className="h-5 w-5 rounded-md border-2 border-town-ink bg-white" />}
                {f.label}
                <span className="sr-only">{ok ? ', found' : ', not found yet'}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="absolute left-[662px] top-[324px] grid h-[38px] w-[255px] place-items-center rounded-full border-2 border-[#E8C27A] bg-town-butter font-display text-[15px] font-bold leading-none text-town-ink" aria-hidden>
        <span className="pt-0.5">Found {found.length} of 4</span>
      </p>
      <Pill tone="orange" data-own-sound disabled={!found.length} onClick={submit} className="absolute left-[662px] top-[376px] h-[52px] w-[255px] text-[21px] font-extrabold">
        {triedOnce && found.length < FLAGS.length ? 'Continue anyway' : 'Submit'}
      </Pill>

      {/* Feedback pill, centred in the email card's empty space between the email and the hint (not over the sky). */}
      {message && !message.soft && (
        <div className="pointer-events-none absolute left-[29px] top-[332px] z-20 flex w-[619px] justify-center">
          <p role="status" className={`rounded-full border-2 px-5 py-1.5 font-display text-[16px] font-bold text-town-ink shadow-card motion-safe:animate-pop ${message.good ? 'border-town-status-green bg-[#DDF3E3]' : 'border-vn-alert bg-town-pink-tint'}`}>
            {message.text}
          </p>
        </div>
      )}
      {message?.soft && (
        <p key={message.id} className="absolute left-[270px] top-[440px] z-20 rounded-lg border-2 border-town-ink bg-white px-3 py-0.5 font-body text-[12px] font-bold text-town-ink motion-safe:animate-fade">{message.text}</p>
      )}
      <p className="sr-only" aria-live="polite">{announce}</p>

      <Pill tone="coral" className="absolute bottom-6 right-6 h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
    </section>
  );
}
