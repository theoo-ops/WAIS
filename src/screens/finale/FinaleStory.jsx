import { useCallback, useState } from 'react';
import { BEATS, CELEBRATE_TITLE, FINALE_TITLE, LINK, SENDER, SMS, celebrateLine } from '../../data/finale.js';
import { AteBea, Avatar, KuyaJun } from '../../components/Characters.jsx';
import { Icon } from '../../components/town.jsx';
import { Banner, Dialogue, NextButton, ProgressDots, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';
import Neighborhood from './Neighborhood.jsx';
import { STORY } from './tokens.js';

/** Entrance for a main object when it first appears: existing pop token (250 ms strong ease-out from scale .95), opacity only under reduced motion. */
const ENTER = 'motion-safe:animate-pop motion-reduce:animate-fade';

/* Characters stand full-body on the park lawn with their feet at y ≈ 372, just above the lowered dialogue box
   (top 70%), so nothing covers their feet. Each one stands as close to the main object as its outstretched hand
   allows, keeping a ~2.5% gap. */
const HEIGHT = 262;
const GAP = 24;
const FIG = {
  player: { width: (120 / 160) * HEIGHT, centre: 0.5, reach: (93.5 - 60) * (HEIGHT / 160), top: 122 },
  kuya: { width: (440 / 790) * HEIGHT, centre: 0.5, reach: (438 - 220) * (HEIGHT / 790), top: 116 },
};

function BigPhone({ x: [l, r], children }) {
  return (
    <div className={`absolute top-[74px] h-[256px] rounded-[26px] bg-town-ink p-[8px] shadow-[0_10px_24px_rgba(31,42,68,.3)] ${ENTER}`} style={{ left: l, width: r - l }}>
      <div className="relative flex h-full flex-col rounded-[19px] bg-white px-3 pt-6">
        <span aria-hidden className="absolute left-1/2 top-2 h-[5px] w-10 -translate-x-1/2 rounded-full bg-town-ink" />
        {children}
      </div>
    </div>
  );
}

const Bubble = ({ children }) => (
  <div className="rounded-xl border-[1.5px] border-[#C9D6E6] bg-[#EEF3FA] px-2.5 py-2 font-body text-[12.5px] font-bold leading-snug text-town-ink">{children}</div>
);
const RedBox = ({ children, className = '' }) => (
  <div className={`rounded-lg border-2 border-vn-alert bg-[#FDE8E9] px-2 py-1 font-body text-[11.5px] font-extrabold leading-tight text-vn-alert ${className}`}>{children}</div>
);
const Small = ({ children }) => <p className="mb-1.5 font-body text-[10.5px] font-extrabold text-town-muted">{children}</p>;

function Card({ x: [l, r], top = 74, height = 252, tone = 'white', children }) {
  return (
    <div className={`absolute flex flex-col items-center rounded-[22px] border-[3px] border-town-teal px-5 pt-4 text-center shadow-card ${ENTER} ${tone === 'cream' ? 'bg-vn-box' : 'bg-white'}`} style={{ left: l, width: r - l, top, height }}>
      {children}
    </div>
  );
}

function MrPhish() {
  return (
    <svg viewBox="0 0 70 92" className="h-[92px] w-[70px]" aria-hidden>
      <path d="M14 92 L20 52 Q35 46 50 52 L56 92 Z" fill="#6B3FA0" />
      <path d="M29 52 L35 68 L41 52 Z" fill="#fff" />
      <path d="M33.5 54 h3 l1.5 14 -3 4 -3 -4 z" fill="#E5484D" />
      <circle cx="35" cy="36" r="13" fill="#F0C29E" />
      <circle cx="30" cy="35" r="1.8" fill="#1F2A44" /><circle cx="40" cy="35" r="1.8" fill="#1F2A44" />
      <path d="M28 42 q7 -4 14 0 q-7 3 -14 0 z" fill="#1F2A44" />
      <ellipse cx="35" cy="26" rx="19" ry="4" fill="#55308A" />
      <rect x="24" y="10" width="22" height="16" rx="3" fill="#6B3FA0" />
      <rect x="24" y="20" width="22" height="4" fill="#2A1840" />
    </svg>
  );
}

/** The report card: same cream surface, hairline and soft shadow as the dialogue box, with a roof-coral stamp. */
function SenderCard({ x: [l, r], height = 214 }) {
  return (
    <div
      className={`absolute top-[74px] flex flex-col items-center rounded-[22px] border border-vn-box-line bg-vn-box px-5 pt-4 text-center ${ENTER}`}
      style={{ left: l, width: r - l, height, boxShadow: STORY.shadow }}
    >
      <p className="font-body text-[11px] font-extrabold tracking-[.02em] text-town-muted">Sender name</p>
      <p className="font-display text-[16px] font-bold leading-tight text-town-ink">Mr. Phish</p>
      <div className="relative mt-1">
        <MrPhish />
        <span
          className="absolute -inset-x-10 top-[42px] grid h-[46px] place-items-center rounded-md border-[3px] font-display text-[15px] font-extrabold tracking-[.12em]"
          style={{ borderColor: STORY.coral, color: STORY.coral, background: `${STORY.coralTint}99` }}
        >
          REPORTED
        </span>
      </div>
    </div>
  );
}

function CallPanel({ x: [l, r], faces = { kuya: 'smile', bea: 'smile' } }) {
  return (
    <div className={`absolute top-[74px] flex h-[196px] flex-col items-center rounded-[22px] bg-town-ink px-4 pt-3 shadow-card ${ENTER}`} style={{ left: l, width: r - l }}>
      <p className="font-display text-[13px] font-bold text-town-teal">Group call · 00:12</p>
      <div className="mt-2 flex gap-7">
        {[['Kuya Jun', 'bg-[#C6D8EC]', <KuyaJun key="k" crop="avatar" mood={faces.kuya} className="h-full" />], ['Ate Bea', 'bg-[#F8E6C8]', <AteBea key="a" crop="head" mood={faces.bea} className="h-full" />]].map(([name, bg, face], k) => (
          <div key={name} className={`flex flex-col items-center gap-1.5 ${ENTER}`} style={{ animationDelay: `${80 + k * 60}ms` }}>
            <span className={`h-[80px] w-[80px] overflow-hidden rounded-full border-[3px] border-white ${bg}`}>{face}</span>
            <span className="font-body text-[12.5px] font-extrabold text-white">{name}</span>
          </div>
        ))}
      </div>
      <span className="mt-auto mb-3 rounded-full px-4 py-0.5 font-body text-[11px] font-extrabold text-white" style={{ background: STORY.coral }}>End</span>
    </div>
  );
}

function MainObject({ beat }) {
  switch (beat.obj) {
    case 'sms':
      return [<BigPhone key="phone" x={beat.objX}><Small>New message</Small><Bubble>{SMS}</Bubble></BigPhone>];
    case 'sender':
      return [<BigPhone key="phone" x={beat.objX}><RedBox className="mb-2">From: {SENDER}</RedBox><Bubble>{SMS}</Bubble></BigPhone>];
    case 'link':
      return [
        <BigPhone key="phone" x={beat.objX}>
          <Small>New message</Small>
          <Bubble>{SMS}<RedBox className="mt-1.5 break-all font-mono text-[10.5px]">{LINK}</RedBox></Bubble>
        </BigPhone>,
      ];
    case 'app':
      return [
        <BigPhone key="app" x={beat.objX}>
          <p className="rounded-lg bg-town-teal py-1.5 text-center font-display text-[13px] font-bold text-white">BrightBank app</p>
          <span className="mx-auto mt-6 grid h-14 w-14 place-items-center rounded-full bg-[#4CAF6A] text-white"><Icon.check className="h-8 w-8" /></span>
          <p className="mt-4 text-center font-body text-[14px] font-extrabold leading-snug text-town-ink">No suspicious login found</p>
        </BigPhone>,
      ];
    case 'rule':
      return [
        <Card key="rule" x={beat.objX} tone="cream">
          <p className="font-body text-[13px] font-extrabold text-town-muted">Ms. Carla&apos;s rule</p>
          <span className="mt-4 grid h-[72px] w-[72px] place-items-center rounded-full bg-town-teal-tint text-[#3E8E7E]"><Icon.shield className="h-10 w-10" /></span>
          <p className="mt-4 font-display text-[19px] font-bold text-vn-alert">NEVER share your OTP</p>
          <p className="mt-1 font-body text-[14px] font-extrabold text-town-ink">Not even with &ldquo;bank staff&rdquo;</p>
        </Card>,
      ];
    case 'savings':
      return [
        <Card key="savings" x={beat.objX}>
          <p className="self-start font-body text-[13px] font-extrabold text-town-muted">Your savings</p>
          <p className="self-start font-display text-[30px] font-extrabold leading-none text-town-ink">₱1,500</p>
          <div className="mt-3 h-[18px] w-full rounded-full border-2 border-town-ink bg-[#4CAF6A]" role="img" aria-label="Savings bar, full" />
          <p className="mt-5 w-full rounded-full bg-vn-alert py-2 font-display text-[16px] font-bold text-white">Act NOW or lose it!</p>
          <p className="mt-4 font-body text-[14px] font-extrabold text-town-ink">Pressure is a scammer&apos;s favorite tool.</p>
        </Card>,
      ];
    case 'call':
      return [<CallPanel key="call" x={beat.objX} faces={beat.call} />];
    case 'reported+call':
      return [<SenderCard key="sender" x={[288, 556]} />, <CallPanel key="call" x={[566, 912]} faces={beat.call} />];
    case 'reported':
      return [<SenderCard key="sender" x={beat.objX} height={226} />];
    default:
      return null;
  }
}

/** Finale-2 to Finale-10: the final scam text, checked step by step. */
export function FinaleStory({ player, name, onDone }) {
  const [i, setI] = useState(0);
  const beat = BEATS[i];
  const typer = useTypewriter(beat.text);
  const last = i === BEATS.length - 1;
  const next = useCallback(() => {
    if (!typer.done) return typer.skip();
    if (last) return onDone();
    setI(i + 1);
  }, [typer, last, i, onDone]);
  useAdvanceKeys(next);

  const who = beat.who === 'kuya' ? 'kuya' : 'player';
  const f = FIG[who];
  const cx = Math.min((beat.cx / 100) * 960, beat.objX[0] - GAP - f.reach);
  const left = cx - f.width * f.centre;

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Finale, the final scam">
      <Neighborhood />
      <div className="pointer-events-none absolute motion-safe:animate-idle" style={{ left, top: f.top }}>
        {who === 'kuya'
          ? <KuyaJun mood={beat.mood} className="h-[262px]" />
          : <Avatar kind={player === 'girl' ? 'girl' : 'boy'} mood={beat.mood} className="h-[262px]" />}
      </div>
      <MainObject beat={beat} />
      <Banner>{FINALE_TITLE}</Banner>
      <Dialogue low speaker={beat.speaker === 'player' ? name : beat.speaker} text={beat.text} typer={typer} />
      <ProgressDots total={BEATS.length} current={i} />
      <NextButton onClick={next} />
    </section>
  );
}

/** One confetti burst: every piece falls once (1.8–2.6 s), starting within the first 400 ms, then the sky is clear. */
const CONFETTI = Array.from({ length: 14 }, (_, k) => ({
  left: 4 + ((k * 37) % 92), delay: (k % 5) * 100, duration: 1800 + ((k * 3) % 5) * 200,
  color: ['#F28B6D', '#4FB3A7', '#F5C04A', '#fff'][k % 4],
}));

/** Finale-11: Ate Bea and the player celebrate on the street. */
export function Celebrate({ player, name, onDone }) {
  const line = celebrateLine(name);
  const typer = useTypewriter(line);
  const next = useCallback(() => (typer.done ? onDone() : typer.skip()), [typer, onDone]);
  useAdvanceKeys(next);
  return (
    <section className="absolute inset-0 overflow-hidden animate-fade" aria-label="Finale, Brightville celebrates">
      <Neighborhood haze={false} />
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden">
        {CONFETTI.map((c, k) => (
          <span key={k} className="absolute top-0 h-3 w-2 rounded-[2px] motion-safe:animate-confetti" style={{ left: `${c.left}%`, background: c.color, animationDelay: `${c.delay}ms`, animationDuration: `${c.duration}ms` }} />
        ))}
      </div>
      <div className="pointer-events-none absolute left-[236px] top-[98px] motion-safe:animate-idle"><AteBea full mood="happy" className="h-[250px]" /></div>
      <div className="pointer-events-none absolute left-[328px] top-[101px] motion-safe:animate-idle motion-safe:[animation-delay:300ms]">
        <Avatar kind={player === 'girl' ? 'girl' : 'boy'} mood="excited" className="h-[250px]" />
      </div>
      <Banner>{CELEBRATE_TITLE}</Banner>
      <Dialogue low speaker="Ate Bea" text={line} typer={typer} />
      <NextButton onClick={next} />
    </section>
  );
}
