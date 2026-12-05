import { useCallback, useEffect, useState } from 'react';
import { SCAM_STEPS } from '../../data/chapter4.js';
import { AteBea, Avatar } from '../../components/Characters.jsx';
import { Banner, Dialogue, NextButton, ProgressDots, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';
import { useSound } from '../../audio/SoundContext.jsx';

/* Layout on the 960 x 540 stage. The wall/floor line is at 62.5% (y 337.5); both characters stand with
   their feet at 68% (y 367) and are about 57% of the stage tall. The dialogue box (top 70%) sits
   entirely below their feet, and every prop sits beside them, never over them. */
const STEP_DELAYS = ['[animation-delay:150ms]', '[animation-delay:450ms]', '[animation-delay:750ms]'];

/* ---------- Gadget Hub: a modern mall electronics store (background only) ---------- */
const GH = {
  wall: '#F3F5F7', seam: '#E3E7EC', ceil: '#EDEFF2', grid: '#D5DAE1', char: '#3B4350', deep: '#2B3445',
  blue: '#4F8FD6', soft: '#8FC3EC', pale: '#BFDDF7', tileA: '#E2E6EB', tileB: '#D6DBE1', grout: '#F7F8FA', silver: '#C9D1DC', coral: '#E9967E',
};
const GH_FLOOR = 337.5; // wall / floor line (62.5%)
const GH_WAIN = 291.6; // top of the charcoal wainscot (54%)
const GH_LIGHTS = [80, 240, 400, 560]; // recessed downlights
const ln = { stroke: GH.deep, strokeWidth: 2, strokeLinejoin: 'round' };

/** Ceiling band with a faint 100px panel grid, a blue LED strip and soft glow, and four recessed downlights. */
function GhCeiling() {
  return (
    <g>
      <defs>
        <linearGradient id="gh-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GH.pale} stopOpacity=".7" /><stop offset="1" stopColor={GH.pale} stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="960" height="36" fill={GH.ceil} />
      {Array.from({ length: 9 }, (_, i) => <line key={i} x1={100 + i * 100} y1="0" x2={100 + i * 100} y2="33" stroke={GH.grid} strokeWidth="1.5" />)}
      <line x1="0" y1="16" x2="960" y2="16" stroke={GH.grid} strokeWidth="1.2" />
      <rect y="36" width="960" height="14" fill="url(#gh-glow)" />
      <rect y="33" width="960" height="3" fill={GH.blue} />
      {GH_LIGHTS.map((x) => (
        <g key={x}>
          <path d={`M${x - 11} 30 L${x + 11} 30 L${x + 48} 150 L${x - 48} 150 Z`} fill="#F4FAFF" opacity=".1" />
          <rect x={x - 15} y="24" width="30" height="8" rx="4" fill="#5A6372" />
          <rect x={x - 10} y="26" width="20" height="4" rx="2" fill="#fff" />
        </g>
      ))}
    </g>
  );
}

/** Off-white wall with thin seams every 7%, then the charcoal wainscot with its LED line and light-gray baseboard. */
function GhWall() {
  return (
    <g>
      <rect width="960" height={GH_FLOOR} fill={GH.wall} />
      {Array.from({ length: 14 }, (_, i) => <line key={i} x1={(i + 1) * 67.2} y1="36" x2={(i + 1) * 67.2} y2={GH_WAIN} stroke={GH.seam} strokeWidth="1.5" />)}
      <rect y={GH_WAIN} width="960" height={GH_FLOOR - GH_WAIN} fill={GH.char} />
      <rect y={GH_WAIN} width="960" height="2" fill={GH.blue} />
      <rect y={GH_FLOOR - 7} width="960" height="7" fill={GH.silver} />
    </g>
  );
}

/** Polished mall floor: 100px checkerboard tiles with light grout, a charcoal threshold, soft streaks and light pools. */
function GhFloor() {
  return (
    <g>
      <rect y={GH_FLOOR} width="960" height={540 - GH_FLOOR} fill={GH.tileA} />
      {Array.from({ length: 3 }, (_, r) => Array.from({ length: 10 }, (_, c) => ((r + c) % 2 ? (
        <rect key={`${r}-${c}`} x={c * 100} y={GH_FLOOR + r * 100} width="100" height="100" fill={GH.tileB} />
      ) : null)))}
      {Array.from({ length: 9 }, (_, i) => <line key={`v${i}`} x1={(i + 1) * 100} y1={GH_FLOOR} x2={(i + 1) * 100} y2="540" stroke={GH.grout} strokeWidth="2" />)}
      {[1, 2].map((r) => <line key={`h${r}`} x1="0" y1={GH_FLOOR + r * 100} x2="960" y2={GH_FLOOR + r * 100} stroke={GH.grout} strokeWidth="2" />)}
      {/* polish: diagonal streaks and a pool of reflected light under each downlight */}
      <g fill="#fff" opacity=".14">
        <path d="M130 540 L230 340 H262 L162 540 Z" />
        <path d="M560 540 L660 340 H676 L576 540 Z" />
        <path d="M800 540 L880 380 H902 L822 540 Z" />
      </g>
      {GH_LIGHTS.map((x) => <ellipse key={x} cx={x} cy={GH_FLOOR + 30} rx="62" ry="10" fill="#fff" opacity=".12" />)}
      <rect y={GH_FLOOR - 1} width="960" height="4" fill={GH.deep} />
    </g>
  );
}

/** Tall glass entrance on the left wall with a soft, low-contrast glimpse of the mall concourse behind it. */
function GhMallGlimpse() {
  const x0 = 0; const x1 = 81.6; const y0 = 70; const y1 = GH_FLOOR - 2; const f = 11;
  return (
    <g>
      <defs><clipPath id="gh-door"><rect x={x0} y={y0 + f} width={x1 - x0 - f} height={y1 - y0 - f} /></clipPath></defs>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={GH.char} />
      <g clipPath="url(#gh-door)">
        <rect x={x0} y={y0} width={x1} height={y1 - y0} fill="#CFE3F2" />
        {/* distant concourse: lighter floor, three muted storefronts, a hanging banner and a round plant */}
        <rect x={x0} y={y1 - 60} width={x1} height="60" fill="#E4EEF6" />
        <rect x="-6" y={y1 - 150} width="34" height="90" rx="4" fill="#E9A38E" opacity=".55" />
        <rect x="30" y={y1 - 136} width="30" height="76" rx="4" fill="#A8D5C8" opacity=".6" />
        <rect x="62" y={y1 - 146} width="30" height="86" rx="4" fill="#F3DFA0" opacity=".6" />
        {[-6, 30, 62].map((x) => <rect key={x} x={x + 5} y={y1 - 130} width="18" height="20" rx="9" fill="#fff" opacity=".45" />)}
        <path d={`M18 ${y0 + 30} H54 V${y0 + 62} L36 ${y0 + 52} L18 ${y0 + 62} Z`} fill="#fff" opacity=".55" />
        <line x1="36" y1={y0 + f} x2="36" y2={y0 + 30} stroke="#9FB3C4" strokeWidth="1.5" opacity=".6" />
        <circle cx="52" cy={y1 - 70} r="10" fill="#9CC9A8" opacity=".55" />
        <rect x="49" y={y1 - 62} width="6" height="8" fill="#B9A08A" opacity=".55" />
        <path d={`M8 ${y0 + 130} L40 ${y0 + 40} M24 ${y0 + 200} L60 ${y0 + 100}`} stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".45" />
      </g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="none" {...ln} />
    </g>
  );
}

/* Small gadgets drawn on a shared baseline (y = top of the shelf or case shelf), each centred on x. */
function Headphones({ x, y }) {
  return (
    <g>
      <rect x={x - 2} y={y - 22} width="4" height="22" fill={GH.char} />
      <rect x={x - 9} y={y - 3} width="18" height="3" rx="1.5" fill={GH.char} />
      <path d={`M${x - 13} ${y - 18} Q${x - 13} ${y - 36} ${x} ${y - 36} Q${x + 13} ${y - 36} ${x + 13} ${y - 18}`} fill="none" stroke={GH.deep} strokeWidth="3.5" strokeLinecap="round" />
      <rect x={x - 17} y={y - 24} width="9" height="13" rx="4" fill={GH.blue} {...ln} strokeWidth="1.5" />
      <rect x={x + 8} y={y - 24} width="9" height="13" rx="4" fill={GH.blue} {...ln} strokeWidth="1.5" />
    </g>
  );
}
function Laptop({ x, y, w = 34 }) {
  const h = w * 0.62;
  return (
    <g>
      <rect x={x - w / 2 + 3} y={y - h - 3} width={w - 6} height={h} rx="2" fill={GH.deep} />
      <rect x={x - w / 2 + 5.5} y={y - h - 0.5} width={w - 11} height={h - 5} rx="1" fill={GH.pale} />
      <rect x={x - w / 2 + 8} y={y - h + 2} width={w * 0.3} height="3" rx="1" fill={GH.blue} />
      <rect x={x - w / 2 + 8} y={y - h + 7} width={w * 0.45} height="2.5" rx="1" fill={GH.soft} />
      <path d={`M${x - w / 2} ${y} L${x - w / 2 + 3} ${y - 3} H${x + w / 2 - 3} L${x + w / 2} ${y} Z`} fill={GH.silver} stroke={GH.deep} strokeWidth="1.2" strokeLinejoin="round" />
    </g>
  );
}
function PhoneStand({ x, y }) {
  return (
    <g>
      <rect x={x - 9} y={y - 4} width="18" height="4" rx="2" fill={GH.char} />
      <rect x={x - 8} y={y - 34} width="16" height="30" rx="3" fill={GH.deep} />
      <rect x={x - 6} y={y - 31.5} width="12" height="25" rx="1.5" fill={GH.blue} />
    </g>
  );
}

/** Floating wall shelf at x 25–50%, y 22–24% with six gadgets evenly spaced on top and a blue LED strip beneath. */
function GhShelf() {
  const top = 119; const x0 = 240; const x1 = 480;
  const xs = [290, 360, 430]; // three items, 70 apart, centred on the shelf
  return (
    <g>
      <rect x={x0} y={top + 11} width={x1 - x0} height="3" fill={GH.blue} opacity=".9" />
      <rect x={x0 + 4} y={top + 14} width={x1 - x0 - 8} height="6" fill={GH.pale} opacity=".35" />
      {[x0 + 30, x1 - 30].map((x) => <path key={x} d={`M${x - 3} ${top + 11} V${top + 24} H${x + 3} V${top + 11}`} fill={GH.char} />)}
      <rect x={x0} y={top} width={x1 - x0} height="11" rx="2" fill={GH.char} {...ln} />
      <Headphones x={xs[0]} y={top} />
      <Laptop x={xs[1]} y={top} w={34} />
      <PhoneStand x={xs[2]} y={top} />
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

/** Gadget Hub, a modern electronics store inside the mall: off-white wall over a charcoal wainscot, a polished tiled
    floor, a ceiling band with a blue LED strip, a glimpse of the mall through the glass door, a wall shelf of gadgets,
    then (optionally) the phone-shop window and the plant in front. */
export function GadgetHubRoom({ shopWindow = false }) {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <GhWall />
      <GhFloor />
      <GhCeiling />
      <GhMallGlimpse />
      <GhShelf />
      {shopWindow && <><ShopWindow /><SaleSticker /></>}
      <Plant />
    </svg>
  );
}

/** Phone-shop window at x 52–96%, y 15–54% (its bottom edge sits on the top of the charcoal wainscot): white frame, light-blue pane, five phones on a display stand, sign on the top edge. */
function ShopWindow() {
  return (
    <g>
      <rect x="499" y="81" width="423" height="209.1" rx="10" fill="#fff" stroke="#1F2A44" strokeWidth="3" />
      <rect x="513" y="95" width="395" height="181.1" rx="5" fill="#CFE6F5" />
      <path d="M560 95 L520 175 M620 95 L540 255" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".55" />
      <g transform="translate(0 -22.9)">
      {/* phone display stand, centred in the pane (x 710.5): one white shelf with a teal price strip on two slim legs.
          Five identical phones stand upright in matching cradles, evenly spaced 65 apart, each resting on the shelf. */}
      <rect x="513" y="291" width="395" height="8" fill="#DCE3EA" />
      {[556, 865].map((x) => (
        <g key={x}>
          <rect x={x - 4} y="264" width="8" height="28" rx="2" fill="#5B6475" />
          <rect x={x - 11} y="289" width="22" height="5" rx="2.5" fill="#1F2A44" />
        </g>
      ))}
      <rect x="556" y="279" width="309" height="5" rx="2.5" fill="#5B6475" />
      <rect x="538.5" y="250" width="344" height="10" rx="4" fill="#fff" stroke="#1F2A44" strokeWidth="2.5" />
      <rect x="544.5" y="259" width="332" height="6" rx="2" fill="#5CBFAE" />
      {[580.5, 645.5, 710.5, 775.5, 840.5].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="249" rx="17" ry="2" fill="#1F2A44" opacity=".15" />
          <rect x={x - 15} y="243" width="30" height="6" rx="2" fill="#DDF3EF" stroke="#1F2A44" strokeWidth="1.5" />
          <rect x={x - 14} y="180" width="28" height="62" rx="4.5" fill="#1F2A44" />
          <rect x={x - 11.5} y="184.5" width="23" height="53" rx="3" fill="#5CBFAE" />
          <rect x={x - 4} y="186" width="8" height="2" rx="1" fill="#1F2A44" />
        </g>
      ))}
      </g>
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
  const play = useSound();
  // Ate Bea's "GOOD JOB!" placard gets its own little fanfare
  useEffect(() => { if (beat.pose === 'placard') play('goodJob'); }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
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
      <GadgetHubRoom shopWindow={beat.window} />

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
