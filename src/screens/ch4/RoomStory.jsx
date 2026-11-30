import { useCallback, useEffect, useState } from 'react';
import { SCAM_STEPS } from '../../data/chapter4.js';
import { AteBea, Avatar } from '../../components/Characters.jsx';
import { Banner, Dialogue, NextButton, ProgressDots, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';

/* Layout on the 960 x 540 stage. The wall/floor line is at 64% (y 346); both characters stand with
   their feet at 68% (y 367) and are about 57% of the stage tall. The dialogue box (top 70%) sits
   entirely below their feet, and every prop sits beside them, never over them. */
const FLOOR_Y = 346;
const STEP_DELAYS = ['[animation-delay:150ms]', '[animation-delay:450ms]', '[animation-delay:750ms]'];

const PATTERN = '#CFC6EA';
const TILE = 48;

/** Wall pattern tile: phone, shield-check, ₱ coin and price tag alternating on an 80px grid (icons ≈ 20px). */
function WallPattern() {
  const st = { fill: 'none', stroke: PATTERN, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <pattern id="ch4-wall" width="160" height="160" patternUnits="userSpaceOnUse">
      <g transform="translate(30 28)" {...st}><rect x="0" y="0" width="12" height="22" rx="3" /><path d="M4.5 18.5h3" /></g>
      <g transform="translate(108 28)" {...st}><path d="M11 0l10 4v7c0 6-4.3 10.5-10 12C5.3 21.5 1 17 1 11V4z" /><path d="M6 11.5l3.5 3.5 6-6.5" /></g>
      <g transform="translate(30 108)" {...st}><circle cx="10" cy="10" r="10" /><path d="M7.5 15V5h3.5a3 3 0 0 1 0 6H7.5M5.5 7.5h9M5.5 9.5h9" strokeWidth="1.6" /></g>
      <g transform="translate(108 108)" {...st}><path d="M1 9V2a1 1 0 0 1 1-1h7l10 10-8 8z" /><circle cx="5.5" cy="5.5" r="1.4" /></g>
    </pattern>
  );
}

/** Mall ceiling: a panelled band with a trim line and six recessed downlights casting faint light. */
function Ceiling() {
  return (
    <g>
      <rect width="960" height="32" fill="#CBC1E8" />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={80 + i * 80} y1="0" x2={80 + i * 80} y2="32" stroke="#BEB3DE" strokeWidth="1.5" />)}
      <rect y="32" width="960" height="6" fill="#B7ACD8" />
      {[80, 240, 400, 560, 720, 880].map((x) => (
        <g key={x}>
          <path d={`M${x - 11} 42 L${x + 11} 42 L${x + 46} 150 L${x - 46} 150 Z`} fill="#FFF8DC" opacity=".22" />
          <rect x={x - 14} y="37" width="28" height="6" rx="3" fill="#F6F2FF" stroke="#A99BD6" strokeWidth="1.2" />
        </g>
      ))}
    </g>
  );
}

/** One small leafy plant in a pot, standing on the floor at the far left. */
function Plant() {
  return (
    <g>
      <ellipse cx="36" cy="347" rx="20" ry="4" fill="#1F2A44" opacity=".1" />
      <circle cx="26" cy="300" r="12" fill="#6AA27C" />
      <circle cx="47" cy="298" r="12" fill="#6AA27C" />
      <circle cx="36" cy="288" r="14" fill="#7FB28E" />
      <circle cx="25" cy="291" r="9" fill="#8CC09A" />
      <circle cx="46" cy="287" r="8" fill="#8CC09A" />
      <path d="M22 310 H50 L46 346 H26 Z" fill="#D9876A" />
      <rect x="19" y="306" width="34" height="8" rx="3" fill="#C97558" />
    </g>
  );
}

/** "SALE" starburst on the upper-right of the shop-window glass, tilted 10°. */
function SaleSticker() {
  const pts = Array.from({ length: 24 }, (_, i) => {
    const r = i % 2 ? 15 : 21;
    const a = (i * Math.PI) / 12;
    return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return (
    <g transform="translate(886 112) rotate(10)">
      <polygon points={pts} fill="#F0CB5A" />
      <text y="4.5" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="12" fill="#1F2A44">SALE</text>
    </g>
  );
}

/** Mall interior: wall with a faint story pattern, ceiling with downlights, baseboard, planked floor and
    (optionally) the phone-shop window with its sticker. Also the backdrop of the shop and chat screens. */
export function LavenderRoom({ shopWindow = false }) {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs><WallPattern /></defs>
      <rect width="960" height={FLOOR_Y} fill="#DAD3F0" />
      <rect width="960" height={FLOOR_Y - 9} fill="url(#ch4-wall)" opacity=".35" />
      <rect y={FLOOR_Y} width="960" height={540 - FLOOR_Y} fill="#C8BEE4" />
      {/* square tiles: 48px grid aligned to the floor line, every other tile a shade lighter */}
      {Array.from({ length: 5 }, (_, r) => Array.from({ length: 20 }, (_, c) => ((r + c) % 2 ? null : (
        <rect key={`${r}-${c}`} x={c * TILE} y={FLOOR_Y + r * TILE} width={TILE} height={TILE} fill="#CEC5E8" />
      ))))}
      {Array.from({ length: 21 }, (_, i) => <line key={`v${i}`} x1={i * TILE} y1={FLOOR_Y} x2={i * TILE} y2="540" stroke="#B7ACD8" strokeWidth="2" />)}
      {Array.from({ length: 4 }, (_, i) => <line key={`h${i}`} x1="0" y1={FLOOR_Y + (i + 1) * TILE} x2="960" y2={FLOOR_Y + (i + 1) * TILE} stroke="#B7ACD8" strokeWidth="2" />)}
      <rect y={FLOOR_Y - 9} width="960" height="10" fill="#B7ACD8" />
      {shopWindow && <><ShopWindow /><SaleSticker /></>}
      <Plant />
      <Ceiling />
    </svg>
  );
}

/** Phone-shop window at x 52–96%, y 15–58%: white frame, light-blue pane, five phones on a display stand, sign on the top edge. */
function ShopWindow() {
  return (
    <g>
      <rect x="499" y="81" width="423" height="232" rx="10" fill="#fff" stroke="#1F2A44" strokeWidth="3" />
      <rect x="513" y="95" width="395" height="204" rx="5" fill="#CFE6F5" />
      <path d="M560 95 L520 175 M620 95 L540 255" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".55" />
      {/* phone display stand: sleek top shelf, teal price strip, slim legs with a crossbar, on a floor strip */}
      <rect x="513" y="291" width="395" height="8" fill="#E8E2F5" />
      {[556, 864].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="264" width="8" height="28" rx="2" fill="#5B6475" />
          <rect x={x - 11} y="289" width="22" height="5" rx="2.5" fill="#1F2A44" />
        </g>
      ))}
      <rect x="556" y="279" width="308" height="5" rx="2.5" fill="#5B6475" />
      <rect x="538" y="250" width="344" height="10" rx="4" fill="#fff" stroke="#1F2A44" strokeWidth="2.5" />
      <rect x="544" y="259" width="332" height="6" rx="2" fill="#5CBFAE" />
      {[580, 645, 710, 775, 840].map((x) => (
        <g key={x}>
          <path d={`M${x - 12} 250 L${x - 8} 242 H${x + 8} L${x + 12} 250 Z`} fill="#DDF3EF" stroke="#1F2A44" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x={x - 15} y="178" width="30" height="64" rx="4.5" fill="#1F2A44" />
          <rect x={x - 12.5} y="182.5" width="25" height="55" rx="3" fill="#5CBFAE" />
          <rect x={x - 4} y="184" width="8" height="2" rx="1" fill="#1F2A44" />
        </g>
      ))}
      {/* sign centred on the top edge */}
      <rect x="640" y="66" width="141" height="30" rx="15" fill="#fff" stroke="#5CBFAE" strokeWidth="3" />
      <text x="710.5" y="87" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="16" fill="#1F2A44" letterSpacing="1">PHONE SHOP</text>
    </g>
  );
}

/** 4-2: the cracked phone beside the player (68 x 132, ≈ 1 : 1.95, a realistic handset). Tap to wobble.
    Corner radius ≈ 14% of the width, slim bezel, small notch at the top. */
function CrackedPhone({ onTap, wobbling }) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-label="Your cracked phone"
      className="absolute left-[388px] top-[176px] h-[132px] w-[68px] rounded-[10px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink"
    >
      <svg viewBox="0 0 68 132" className={`h-full w-full ${wobbling ? 'motion-safe:animate-wiggle' : ''}`} aria-hidden>
        <rect x="0" y="0" width="68" height="132" rx="10" fill="#1F2A44" />
        <rect x="3" y="6" width="62" height="120" rx="7" fill="#fff" />
        {/* cracks: the original pattern, rescaled to the screen so it still radiates from the top edge */}
        <path
          d="M40 14 L30 52 L44 70 L22 112 L34 132 L18 166 M30 52 L12 64 M44 70 L57 84 M22 112 L7 106 M34 132 L50 148"
          transform="translate(3 6) scale(1.24 0.79) translate(-7 -14)"
          fill="none" stroke="#1F2A44" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke"
        />
        <rect x="27" y="8" width="14" height="3.5" rx="1.75" fill="#1F2A44" />
      </svg>
    </button>
  );
}

/** 4-4.1.1: the phone beside Ate Bea (96 x 170, ≈ 1 : 1.8) showing that the seller blocked you. */
function BlockedPhone() {
  return (
    <div className="absolute left-[262px] top-[144px] h-[170px] w-[96px] rounded-[13px] bg-town-ink px-[4px] py-[8px] shadow-[0_8px_20px_rgba(31,42,68,.25)] motion-safe:animate-pop" role="img" aria-label="Phone message: The seller has blocked you.">
      <div className="relative flex h-full flex-col rounded-[9px] bg-white px-1.5 pt-[9px]">
        <span aria-hidden className="absolute left-1/2 top-[2.5px] h-1 w-[18px] -translate-x-1/2 rounded-full bg-town-ink" />
        <p className="flex items-center gap-1 border-b border-[#E3E6EC] pb-1 font-display text-[9px] font-bold leading-none text-town-ink">
          <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-[#C9CEDA] text-[8px] text-white">?</span> Seller
        </p>
        <p className="mt-1.5 self-start rounded-lg rounded-tl-sm whitespace-nowrap bg-[#EEF0F4] px-1 py-0.5 font-body text-[7px] font-bold leading-tight text-town-muted">Only one left!</p>
        <p className="mt-1 self-end rounded-lg rounded-tr-sm whitespace-nowrap bg-town-teal-tint px-1 py-0.5 font-body text-[7px] font-bold leading-tight text-town-ink">Payment sent ✓</p>
        <p className="mt-auto mb-2 rounded-md border-[1.5px] border-vn-alert bg-[#FDE8E9] px-1 py-1.5 text-center font-body text-[9px] font-extrabold leading-tight text-vn-alert">
          The seller has blocked you.
        </p>
      </div>
    </div>
  );
}

/** 4-4.1.2: what to do if you're scammed (x 57–86%, y 14–56%); rows slide in one by one. */
function ScamSteps() {
  return (
    <div className="absolute left-[547px] top-[76px] h-[226px] w-[279px] rounded-[18px] border-[3px] border-town-teal bg-vn-box px-4 pt-3 shadow-card">
      <h3 className="text-center font-display text-[19px] font-bold text-town-ink">If You&apos;re Scammed</h3>
      <ol className="mt-2.5 space-y-2.5">
        {SCAM_STEPS.map((step, i) => (
          <li key={step} className={`flex h-[44px] items-center gap-2.5 rounded-xl bg-white px-2.5 font-body text-[14px] font-extrabold leading-tight text-town-ink shadow-[0_2px_0_rgba(31,42,68,.08)] motion-safe:animate-slidein ${STEP_DELAYS[i]}`}>
            <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-town-ink bg-town-orange pt-0.5 font-display text-[14px] font-extrabold leading-none">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Mr. Phish's avatar: purple cap; the purple mask lifts off on entry (600ms). */
function PhishAvatar() {
  return (
    <svg viewBox="0 0 60 60" className="h-[58px] w-[58px] shrink-0" aria-hidden>
      <circle cx="30" cy="30" r="28" fill="#EDE6FA" stroke="#1F2A44" strokeWidth="2" />
      <circle cx="30" cy="34" r="15" fill="#F0C29E" />
      <circle cx="24.5" cy="34" r="2" fill="#1F2A44" />
      <circle cx="35.5" cy="34" r="2" fill="#1F2A44" />
      <path d="M24 41.5 Q30 39 36 41.5" fill="none" stroke="#1F2A44" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 27 Q14 13 30 13 Q46 13 46 27 Z" fill="#6B3FA0" />
      <rect x="11" y="25" width="38" height="5" rx="2.5" fill="#55308A" />
      <g className="ch4-mask">
        <path d="M14 30 Q30 26 46 30 V37 Q38 40 30 36 Q22 40 14 37 Z" fill="#8E5CC9" stroke="#55308A" strokeWidth="1.5" />
        <ellipse cx="24" cy="33.5" rx="3.6" ry="2.4" fill="#2A1840" />
        <ellipse cx="36" cy="33.5" rx="3.6" ry="2.4" fill="#2A1840" />
      </g>
    </svg>
  );
}

/** 4-7: seller profile card (x 55–86%, y 20–50%). */
function SellerProfile() {
  return (
    <div className="absolute left-[528px] top-[108px] h-[162px] w-[298px] rounded-[20px] border-[3px] border-town-teal bg-white px-4 pt-2.5 shadow-card motion-safe:animate-pop">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-[15px] font-bold text-town-ink">Seller profile</h3>
        <span className="rounded-full bg-[#FDE8E9] px-2.5 py-0.5 font-body text-[11px] font-extrabold text-vn-alert">● Reported</span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <PhishAvatar />
        <div>
          <p className="font-display text-[22px] font-extrabold leading-none text-[#6B3FA0]">Mr. Phish</p>
          <p className="mt-1 font-body text-[12px] font-bold text-town-muted">Scammer in disguise</p>
        </div>
      </div>
      <p className="mt-3 rounded-full bg-vn-alert py-1.5 text-center font-display text-[14px] font-bold leading-none text-white">
        <span className="relative top-px">Unmasked: it was Mr. Phish!</span>
      </p>
    </div>
  );
}

/**
 * Chapter 4 room scenes (4-2, 4-4.1.1, 4-4.1.2, 4-4.2.1, 4-7). beats from data/chapter4.js.
 * player: the player's avatar kind ('boy' | 'girl'), shown only on beats that ask for it.
 */
export default function RoomStory({ beats, player, onDone, label }) {
  const [i, setI] = useState(0);
  const beat = beats[i];
  const typer = useTypewriter(beat.text);
  const last = i === beats.length - 1;
  const [kind, setKind] = useState(player === 'girl' ? 'girl' : 'boy'); // 4-2 test toggle, local only
  const [toast, setToast] = useState(null);
  const [wobble, setWobble] = useState(false);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const next = useCallback(() => {
    if (!typer.done) return typer.skip();
    if (last) return onDone();
    setI(i + 1);
  }, [typer, last, i, onDone]);
  useAdvanceKeys(next);

  function tapPhone() {
    setToast({ text: 'That crack is why we need a new phone!', key: Date.now() });
    setWobble(false);
    requestAnimationFrame(() => setWobble(true));
    setTimeout(() => setWobble(false), 450);
  }

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label={label}>
      <LavenderRoom shopWindow={beat.window} />

      {/* props beside the characters */}
      {beat.prop === 'blocked' && <BlockedPhone />}
      {beat.prop === 'steps' && <ScamSteps key={i} />}
      {beat.prop === 'phish' && <SellerProfile />}

      {/* characters, full body, feet on the floor at y 367 */}
      <div className="pointer-events-none absolute top-[66px] motion-safe:animate-idle" style={{ left: beat.beaX ?? 77 }}>
        <AteBea full mood={beat.mood} pose={beat.pose} className="h-[310px]" />
      </div>
      {beat.player && (
        <div className="pointer-events-none absolute left-[182px] top-[71px] motion-safe:animate-idle motion-safe:[animation-delay:300ms]">
          <Avatar kind={kind} mood={beat.player} className="h-[310px]" />
        </div>
      )}
      {beat.prop === 'cracked' && <CrackedPhone onTap={tapPhone} wobbling={wobble} />}

      {toast && (
        <p key={toast.key} role="status" className="absolute left-[384px] top-[322px] z-30 whitespace-nowrap rounded-full border-2 border-town-ink bg-white px-4 py-1 font-body text-[13px] font-extrabold text-town-ink shadow-card motion-safe:animate-pop">
          {toast.text}
        </p>
      )}

      <Banner>{beat.banner}</Banner>
      {beat.player && (
        <button
          type="button"
          onClick={() => setKind((k) => (k === 'boy' ? 'girl' : 'boy'))}
          aria-label={`Preview player: ${kind === 'boy' ? 'Boy' : 'Girl'}. Switch`}
          className="absolute bottom-4 left-4 z-30 rounded-full border-2 border-town-ink bg-white px-3 py-1 font-body text-[12px] font-extrabold text-town-ink shadow-btn focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink"
        >
          Player: {kind === 'boy' ? 'Boy' : 'Girl'} ⇄
        </button>
      )}
      <Dialogue low speaker="Ate Bea" text={beat.text} typer={typer} />
      {beats.length > 1 && <ProgressDots total={beats.length} current={i} />}
      <NextButton onClick={next} />
    </section>
  );
}
