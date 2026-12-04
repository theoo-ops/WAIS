import { Shoe } from './Limbs.jsx';

/* Same palette and 120 x 160 proportions as the player Avatar, so the broke version reads as the same character. */
const SKIN = '#F6C9A4';
const SKIN_LINE = '#DDA27C';
const HAIR = '#3A2A22';
const TOP = '#F9B84A';
const TOP_CREASE = '#E59A2E';
const PACK = '#F28C38';
const STRAP = '#E07A2E';
const INK = '#1F2A44';
const LINING = '#F4F0E6';
const LINING_LINE = '#CFC6B4';
const WALLET = '#8A5A3B';
const WALLET_DARK = '#6E4529';
const WALLET_INSIDE = '#C49A72';

/** A pocket turned inside out: a pale lining pouch hanging from the hip. dir -1 = viewer's left. */
function Pocket({ x, y, dir }) {
  return (
    <path
      d={`M${x} ${y} q${-7 * dir} 1 ${-7 * dir} 7 q0 5 ${5 * dir} 5 q${4 * dir} -1 ${4 * dir} -6 z`}
      fill={LINING} stroke={LINING_LINE} strokeWidth="1.2" strokeLinejoin="round"
    />
  );
}

/**
 * The player when they've run out of money (shown after three 1-star mini-game results). Same outfit and identity
 * as the Avatar; only the condition, pose and expression change: slightly slouched shoulders and a lowered head,
 * a few stray hairs, an untucked, creased top, both pockets turned inside out, and both hands holding an open,
 * empty wallet that the player is looking down at with a worried face. Nothing torn or dirty.
 * kind: 'boy' | 'girl'.
 */
export function BrokeAvatar({ kind, className = 'h-[132px]' }) {
  const girl = kind === 'girl';
  return (
    <svg viewBox="0 0 120 160" className={`w-auto ${className}`} role="img" aria-label={girl ? 'Girl looking worried at her empty wallet, pockets turned out' : 'Boy looking worried at his empty wallet, pockets turned out'}>
      <ellipse cx="60" cy="153" rx="30" ry="4.5" fill={INK} opacity=".12" />
      {/* backpack, sitting a little lower on slouched shoulders */}
      <rect x="29" y="67" width="62" height="53" rx="13" fill={PACK} />
      <rect x="25" y="89" width="10" height="22" rx="5" fill={STRAP} />
      {/* legs + pockets turned out */}
      {girl ? (
        <>
          <rect x="47" y="116" width="10" height="31" rx="5" fill={SKIN} />
          <rect x="63" y="116" width="10" height="31" rx="5" fill={SKIN} />
          <Shoe x={52} y={145} w={10} dir={-1} kind="flat" color={INK} line="#141C30" accent="#F06575" />
          <Shoe x={68} y={145} w={10} dir={1} kind="flat" color={INK} line="#141C30" accent="#F06575" />
          <path d="M41 104 H79 L87 124 Q60 130 33 124 Z" fill="#5CBFAE" />
          <path d="M52 112 l-2 10 M68 112 l2 10" stroke="#4AA898" strokeWidth="1.3" strokeLinecap="round" />
          <Pocket x={39} y={108} dir={-1} />
          <Pocket x={81} y={108} dir={1} />
        </>
      ) : (
        <>
          <rect x="45" y="110" width="13" height="36" rx="5" fill="#2F3B63" />
          <rect x="62" y="110" width="13" height="36" rx="5" fill="#2F3B63" />
          <rect x="41" y="106" width="38" height="14" rx="5" fill="#2F3B63" />
          <Shoe x={51.5} y={145} w={13} dir={-1} kind="sneaker" color={INK} line="#141C30" />
          <Shoe x={68.5} y={145} w={13} dir={1} kind="sneaker" color={INK} line="#141C30" />
          <Pocket x={45} y={116} dir={-1} />
          <Pocket x={75} y={116} dir={1} />
        </>
      )}
      {/* top: rounder, lower shoulders; the hem hangs untucked and a little uneven, with two soft creases */}
      <path
        d={girl
          ? 'M40 82 Q40 68 54 67 H66 Q80 68 80 82 V106 Q70 109 60 107 Q50 109 40 106 Z'
          : 'M40 82 Q40 68 54 67 H66 Q80 68 80 82 V114 Q71 117 62 114 Q50 118 40 114 Z'}
        fill={TOP}
      />
      <path d={girl ? 'M50 99 q4 2 8 0 M63 102 q3 1.5 7 -0.5' : 'M50 106 q4 2 8 0 M63 109 q3 1.5 7 -0.5'} fill="none" stroke={TOP_CREASE} strokeWidth="1.3" strokeLinecap="round" />
      <rect x="45" y="69" width="5" height="28" rx="2.5" fill={STRAP} />
      {/* one strap has slipped a little off the shoulder */}
      <rect x="71" y="71" width="5" height="27" rx="2.5" fill={STRAP} transform="rotate(6 73 71)" />
      {/* both arms bend in to hold the wallet at the waist */}
      <path d="M41 75 L36 96 L51 99" fill="none" stroke={TOP} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M79 75 L84 96 L69 99" fill="none" stroke={TOP} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      {/* the open, empty wallet: two leather halves, pale inside, empty card slots */}
      <g>
        <path d="M60 93 L47 90.5 Q45.5 90.3 45.6 92 L46.5 103 Q46.7 104.4 48 104.5 L60 106 Z" fill={WALLET} />
        <path d="M60 93 L73 90.5 Q74.5 90.3 74.4 92 L73.5 103 Q73.3 104.4 72 104.5 L60 106 Z" fill={WALLET_DARK} />
        <path d="M58.5 94.5 L49 92.8 L49.8 102 L58.5 103.4 Z" fill={WALLET_INSIDE} />
        <path d="M61.5 94.5 L71 92.8 L70.2 102 L61.5 103.4 Z" fill={WALLET_INSIDE} />
        <path d="M50 96 L58 97.3 M50.3 99 L58 100.2 M62 97.3 L70 96 M62 100.2 L69.7 99" stroke={WALLET} strokeWidth="1" strokeLinecap="round" />
        <path d="M60 93 V106" stroke={WALLET_DARK} strokeWidth="1.2" />
      </g>
      {/* hands gripping the wallet's outer edges */}
      <ellipse cx="47.5" cy="99.5" rx="4.6" ry="5.4" fill={SKIN} stroke={SKIN_LINE} strokeWidth="1" />
      <path d="M49.5 96 q2.4 1.2 2.6 3.6" fill="none" stroke={SKIN_LINE} strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="72.5" cy="99.5" rx="4.6" ry="5.4" fill={SKIN} stroke={SKIN_LINE} strokeWidth="1" />
      <path d="M70.5 96 q-2.4 1.2 -2.6 3.6" fill="none" stroke={SKIN_LINE} strokeWidth="1" strokeLinecap="round" />
      {/* head lowered a touch toward the wallet */}
      <g transform="translate(0 3)">
        {girl && <path d="M78 24 C94 22 100 38 94 54 C92 46 86 40 80 38 Z" fill={HAIR} />}
        {girl && <path d="M95 46 q4 5 1 10" fill="none" stroke={HAIR} strokeWidth="1.6" strokeLinecap="round" />}
        <rect x="54" y="56" width="12" height="9" rx="3" fill="#E9B48D" />
        <circle cx="38" cy="42.5" r="5" fill={SKIN} />
        <circle cx="82" cy="42.5" r="5" fill={SKIN} />
        <circle cx="60" cy="40" r="22" fill={SKIN} />
        <path
          d={girl
            ? 'M37 44 C34 21 49 14 61 15 C76 16 85 26 83 41 C80 33 73 27 63 27 C55 29 47 31 41 46 Z'
            : 'M38 39 C37 20 50 14 61 15 C75 16 84 25 82 39 C79 32 74 28 67 27 C64 31 57 31 54 28 C48 30 42 33 38 39 Z'}
          fill={HAIR}
        />
        {/* a few stray hairs: untidy, not unkempt */}
        {girl ? (
          <path d="M56 15.5 q-2 -5 2 -7 M64 15.5 q3 -4 7 -3 M44 30 q-4 3 -3 8" fill="none" stroke={HAIR} strokeWidth="1.7" strokeLinecap="round" />
        ) : (
          <path d="M52 17 q-3 -5 0 -8 M60 15 q1 -6 5 -7 M70 18 q4 -4 8 -3" fill="none" stroke={HAIR} strokeWidth="2" strokeLinecap="round" />
        )}
        {girl && <circle cx="82" cy="25" r="4.2" fill="#F06575" />}
        {/* eyes glance down at the wallet; worried brows, wobbly frown, a small sweat drop */}
        <circle cx="52" cy="44.5" r="2.6" fill={INK} />
        <circle cx="68" cy="44.5" r="2.6" fill={INK} />
        <circle cx="46.5" cy="50" r="3.6" fill="#F29A8A" opacity=".55" />
        <circle cx="73.5" cy="50" r="3.6" fill="#F29A8A" opacity=".55" />
        <path d="M48.5 37.5 L55 35.5 M65 35.5 L71.5 37.5" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M54 54.5 Q57 51.8 60 54 Q63 51.8 66 54.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M78.5 31 q-2.6 3.6 -0.6 5.6 q2.6 0.6 2.4 -2 q-0.3 -1.8 -1.8 -3.6 z" fill="#9FD4F2" stroke="#6FB4DE" strokeWidth=".8" />
      </g>
    </svg>
  );
}
