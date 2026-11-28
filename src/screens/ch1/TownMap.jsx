import { useEffect, useState } from 'react';
import { MAP_TIP, PLACES, PLACE_NOTES } from '../../data/chapter1.js';
import { AteBea } from '../../components/Characters.jsx';
import { Icon } from '../../components/town.jsx';

const INK = '#1F2A44';

/* ---------- Building art (150 x 110) ---------- */

function Building({ id }) {
  switch (id) {
    case 'grocery':
      return (
        <>
          <rect x="18" y="34" width="114" height="72" fill="#F3CFA8" stroke={INK} strokeWidth="2.5" />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={14 + i * 20.3} y="24" width="20.3" height="18" fill={i % 2 ? '#fff' : '#F2A29A'} />)}
          <rect x="14" y="24" width="122" height="18" fill="none" stroke={INK} strokeWidth="2.5" />
          <rect x="28" y="52" width="46" height="34" fill="#fff" stroke="#5CBFAE" strokeWidth="3" />
          <rect x="88" y="54" width="30" height="52" fill="#8A5A3C" stroke={INK} strokeWidth="2" />
          <rect x="24" y="90" width="22" height="14" fill="#E0974A" stroke={INK} strokeWidth="1.5" />
          <circle cx="30" cy="88" r="4" fill="#E5484D" /><circle cx="39" cy="88" r="4" fill="#4CAF6A" />
          <rect x="50" y="90" width="22" height="14" fill="#E0974A" stroke={INK} strokeWidth="1.5" />
          <circle cx="56" cy="88" r="4" fill="#F9C846" /><circle cx="65" cy="88" r="4" fill="#E5484D" />
        </>
      );
    case 'home':
      return (
        <>
          <rect x="30" y="44" width="90" height="62" fill="#F6E3C4" stroke={INK} strokeWidth="2.5" />
          <rect x="22" y="28" width="106" height="20" fill="#F2A29A" stroke={INK} strokeWidth="2.5" />
          <rect x="42" y="58" width="26" height="22" fill="#fff" stroke="#5CBFAE" strokeWidth="3" />
          <rect x="82" y="64" width="24" height="42" fill="#8A5A3C" stroke={INK} strokeWidth="2" />
          <rect x="110" y="84" width="10" height="22" fill="#E5484D" />
        </>
      );
    case 'cafe':
      return (
        <>
          <rect x="22" y="30" width="106" height="76" fill="#A8DCC8" stroke={INK} strokeWidth="2.5" />
          <rect x="16" y="24" width="118" height="12" fill="#5CBFAE" stroke={INK} strokeWidth="2.5" />
          <rect x="52" y="42" width="46" height="14" rx="3" fill="#fff" stroke={INK} strokeWidth="1.5" />
          <text x="75" y="53" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="10" fill={INK}>CAFE</text>
          <rect x="30" y="66" width="34" height="26" fill="#2F3B63" /><rect x="34" y="70" width="26" height="18" fill="#7FB8D6" />
          <rect x="70" y="66" width="22" height="26" fill="#2F3B63" /><rect x="74" y="70" width="14" height="18" fill="#7FB8D6" />
          <rect x="100" y="62" width="20" height="44" fill="#2F3B63" />
        </>
      );
    case 'townhall':
      return (
        <>
          <rect x="28" y="40" width="94" height="66" fill="#E8A68A" stroke={INK} strokeWidth="2.5" />
          <rect x="22" y="32" width="106" height="12" fill="#B5534F" stroke={INK} strokeWidth="2.5" />
          <line x1="104" y1="32" x2="104" y2="6" stroke={INK} strokeWidth="2.5" />
          <path d="M104 7 h18 l-5 6 5 6 h-18z" fill="#E5484D" stroke={INK} strokeWidth="1.5" />
          <rect x="42" y="56" width="28" height="50" fill="#8A5A3C" stroke={INK} strokeWidth="2" />
          <rect x="80" y="56" width="28" height="22" fill="#fff" stroke="#5CBFAE" strokeWidth="3" />
        </>
      );
    case 'bank':
      return (
        <>
          <polygon points="18,38 75,10 132,38" fill="#F7DC8A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <text x="75" y="33" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="13" fill={INK}>₱</text>
          <rect x="22" y="38" width="106" height="10" fill="#F9C846" stroke={INK} strokeWidth="2.5" />
          {[32, 56, 84, 108].map((x) => <rect key={x} x={x} y="48" width="10" height="50" fill="#fff" stroke={INK} strokeWidth="2" />)}
          <rect x="66" y="66" width="18" height="32" fill="#8A5A3C" />
          <rect x="18" y="98" width="114" height="10" fill="#F7DC8A" stroke={INK} strokeWidth="2.5" />
        </>
      );
    case 'mall':
      return (
        <>
          <rect x="16" y="30" width="118" height="76" fill="#B9A8DD" stroke={INK} strokeWidth="2.5" />
          <rect x="16" y="24" width="118" height="12" fill="#9C88C9" stroke={INK} strokeWidth="2.5" />
          <rect x="54" y="40" width="42" height="14" rx="3" fill="#F9C846" stroke={INK} strokeWidth="1.5" />
          <text x="75" y="51" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="10" fill={INK}>MALL</text>
          {[26, 62, 98].map((x) => <rect key={x} x={x} y="62" width="26" height="44" fill="#DDE6F7" stroke={INK} strokeWidth="2" />)}
        </>
      );
    default:
      return null;
  }
}

const Tree = ({ x, y, r = 11 }) => (
  <g>
    <rect x={x - 2.5} y={y} width="5" height="14" rx="2" fill="#8A5A3C" />
    <circle cx={x} cy={y - r * 0.3} r={r} fill="#4CAF6A" />
  </g>
);

function MapGround() {
  const road = 'M-20 236 C 150 206 300 262 480 232 S 780 206 980 240';
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="960" height="540" fill="#D5E8C4" />
      {PLACES.map((p) => <ellipse key={p.id} cx={p.x + 75} cy={p.y + 86} rx="112" ry="62" fill="#E2EFD6" />)}
      {PLACES.map((p) => (
        <line key={`${p.id}-spur`} x1={p.x + 75} y1={p.y + 100} x2={p.x + 75} y2={p.y < 200 ? 228 : p.y + 10} stroke="#F1E4C8" strokeWidth="18" strokeLinecap="round" />
      ))}
      <path d={road} fill="none" stroke="#E3D3B0" strokeWidth="50" strokeLinecap="round" />
      <path d={road} fill="none" stroke="#F1E4C8" strokeWidth="44" strokeLinecap="round" />
      <path d={road} fill="none" stroke="#E3B96B" strokeWidth="3" strokeDasharray="16 12" strokeLinecap="round" />
      {[[317, 226], [586, 222], [797, 214]].map(([x, y]) => (
        <g key={x}><rect x={x - 1.5} y={y - 14} width="3" height="22" rx="1.5" fill={INK} /><rect x={x - 7} y={y - 18} width="14" height="7" rx="2" fill="#fff" stroke={INK} strokeWidth="1.5" /></g>
      ))}
      {[[40, 92], [40, 150], [370, 120], [655, 112], [930, 92], [930, 150], [930, 300], [930, 360], [655, 350], [370, 352], [150, 300]].map(([x, y]) => (
        <Tree key={`${x}-${y}`} x={x} y={y} />
      ))}
      {[[210, 278], [300, 290], [560, 268], [620, 196], [760, 270], [860, 196]].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="11" ry="6" fill="#4CAF6A" />
      ))}
    </svg>
  );
}

/** Small Aling Nena, the grocer, standing beside her store. */
function AlingNena() {
  return (
    <svg viewBox="0 0 44 96" className="h-[92px] w-auto" aria-hidden>
      <rect x="13" y="78" width="6" height="14" fill="#FBD3B5" /><rect x="25" y="78" width="6" height="14" fill="#FBD3B5" />
      <path d="M10 44 h24 l5 38 h-34z" fill="#E5484D" />
      <rect x="15" y="50" width="14" height="26" rx="3" fill="#fff" />
      <rect x="4" y="46" width="7" height="24" rx="3.5" fill="#FBD3B5" /><rect x="33" y="46" width="7" height="24" rx="3.5" fill="#FBD3B5" />
      <circle cx="22" cy="10" r="7" fill="#1B1B22" />
      <circle cx="22" cy="26" r="14" fill="#FBD3B5" />
      <path d="M8 24 C8 12 36 12 36 24 C30 18 14 18 8 24Z" fill="#1B1B22" />
      <circle cx="17" cy="27" r="1.6" fill={INK} /><circle cx="27" cy="27" r="1.6" fill={INK} />
      <path d="M18 32 Q22 35 26 32" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const STATUS_STYLE = {
  completed: { dot: 'bg-town-status-green', label: 'Completed' },
  current: { dot: 'bg-town-gold', label: 'Current' },
  locked: { dot: 'bg-town-status-gray', label: 'Locked' },
};

/** completed > current (unlocked, not yet done) > locked */
export function statusOf(id, game) {
  if ((game.completed || []).includes(id)) return 'completed';
  if ((game.unlocked || []).includes(id)) return 'current';
  return 'locked';
}

const level = (xp) => Math.floor(xp / 100) + 1;

/**
 * Town map. `onVisit(id)` is called for the current destination that has a playable chapter;
 * everything else answers with a toast.
 */
export default function TownMap({ game, playable, onVisit }) {
  const [toast, setToast] = useState(null); // { text, x, y, key }
  const [shaking, setShaking] = useState(null);
  const lvl = level(game.xp);
  const into = game.xp - (lvl - 1) * 100;
  const current = PLACES.find((p) => statusOf(p.id, game) === 'current');
  const groceryTime = statusOf('grocery', game) === 'current';

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  function say(text, p) {
    setToast({ text, x: p.x + 75, y: p.y - 44, key: Date.now() });
  }

  function tap(p, status) {
    if (status === 'current') {
      if (playable.includes(p.id)) return onVisit(p.id);
      return say(PLACE_NOTES[p.id] || `${p.label} opens in a later chapter!`, p);
    }
    if (status === 'completed') return say('Already done!', p);
    setShaking(p.id);
    setTimeout(() => setShaking(null), 420);
    return say(current ? `Not yet! Visit ${current.label} first.` : 'Earn XP to unlock', p);
  }

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Town map">
      <MapGround />

      {PLACES.map((p) => {
        const status = statusOf(p.id, game);
        const PlaceIcon = Icon[p.icon];
        const isCurrent = status === 'current';
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => tap(p, status)}
            aria-label={`${p.label}, ${STATUS_STYLE[status].label}`}
            className={`group absolute flex w-[150px] touch-manipulation flex-col items-center rounded-2xl focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-town-ink ${shaking === p.id ? 'motion-safe:animate-shake' : ''}`}
            style={{ left: p.x, top: p.y - 30 }}
          >
            {/* hover / focus tooltip */}
            <span aria-hidden className="pointer-events-none absolute -top-9 z-20 whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-2 py-0.5 font-body text-[11px] font-bold text-town-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
              {p.label} · {status === 'locked' ? 'Earn XP to unlock' : STATUS_STYLE[status].label}
            </span>
            {isCurrent && (
              <svg aria-hidden viewBox="0 0 20 14" className="absolute -top-[30px] h-3.5 w-5 text-town-coral motion-safe:animate-bob group-hover:opacity-0"><path d="M2 2h16L10 12z" fill="currentColor" stroke="#1F2A44" strokeWidth="2" strokeLinejoin="round" /></svg>
            )}
            <span className="relative z-10 grid h-9 w-9 place-items-center rounded-full border-2 border-town-ink bg-white text-town-ink">
              {isCurrent && <span aria-hidden className="absolute -inset-1.5 rounded-full border-[3px] border-town-gold motion-safe:animate-ping" />}
              {isCurrent && <span aria-hidden className="absolute -inset-1 rounded-full border-[3px] border-town-gold" />}
              <PlaceIcon className="h-5 w-5" />
            </span>
            <span className="relative">
              <svg viewBox="0 0 150 110" className={`-mt-2 h-[110px] w-[150px] transition-transform duration-150 ease-out group-hover:-translate-y-1 motion-reduce:transition-none ${status === 'locked' ? 'opacity-90 grayscale-[.55]' : ''}`} aria-hidden>
                <Building id={p.id} />
              </svg>
              {isCurrent && (
                <span aria-hidden className="absolute right-1 top-0 grid h-7 w-7 place-items-center rounded-full border-2 border-town-ink bg-town-orange font-display text-[17px] font-extrabold leading-none text-town-ink motion-safe:animate-bob">!</span>
              )}
            </span>
            <span className="mt-1 flex items-center gap-1.5 rounded-full bg-town-ink py-1 pl-1.5 pr-3 font-display text-[13px] font-bold leading-none text-white">
              {status === 'locked' && <Icon.lock className="h-3.5 w-3.5 text-town-status-gray" />}
              {status === 'completed' && <span className="grid h-4 w-4 place-items-center rounded-full bg-town-status-green"><Icon.check className="h-2.5 w-2.5" /></span>}
              {status === 'current' && <span className="grid h-4 w-4 place-items-center rounded-full bg-town-orange font-extrabold text-town-ink">!</span>}
              <span className="pt-px">{p.label}</span>
            </span>
          </button>
        );
      })}

      {groceryTime && <div className="absolute left-[262px] top-[96px]" aria-hidden><AlingNena /></div>}

      {/* HUD */}
      <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-town-ink py-1 pl-1 pr-4 text-white">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-town-teal pt-0.5 font-display text-[15px] font-extrabold leading-none text-white">{lvl}</span>
        <span className="flex flex-col">
          <span className="font-body text-[12px] font-extrabold leading-tight">Level {lvl} <span className="ml-1.5 opacity-85">{game.xp} / {lvl * 100} XP</span></span>
          <span className="mt-0.5 h-1.5 w-[130px] overflow-hidden rounded-full bg-white/25" role="progressbar" aria-label="XP to next level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={into}>
            <span className="block h-full rounded-full bg-town-gold transition-[width] duration-500" style={{ width: `${into}%` }} />
          </span>
        </span>
      </div>
      <div className="group absolute right-4 top-3">
        <button
          type="button"
          aria-label="Locked places open as you earn XP"
          onClick={() => setToast({ text: 'Locked places open as you earn XP', x: 860, y: 58, key: Date.now() })}
          className="grid h-10 w-10 place-items-center rounded-full border-2 border-town-ink bg-town-gold text-town-ink shadow-btn transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink"
        >
          <Icon.lock className="h-5 w-5" />
        </button>
        <span aria-hidden className="pointer-events-none absolute right-0 top-12 whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-2 py-0.5 font-body text-[11px] font-bold text-town-ink opacity-0 transition-opacity group-hover:opacity-100">
          Locked places open as you earn XP
        </span>
      </div>

      {/* Ate Bea guides you in Chapter 1 */}
      {groceryTime && (
        <>
          <div className="absolute -left-4 top-[318px] motion-safe:animate-idle" aria-hidden><AteBea className="h-[250px]" /></div>
          <p className="absolute left-3 top-[232px] w-[184px] rounded-2xl rounded-bl-sm border-2 border-town-ink bg-white px-3 py-2 font-body text-[12px] font-bold leading-snug text-town-ink shadow-[0_6px_14px_rgba(31,42,68,.15)]">
            {MAP_TIP}
          </p>
        </>
      )}

      {/* Toast */}
      <p className="sr-only" aria-live="polite">{toast?.text}</p>
      {toast && (
        <span key={toast.key} aria-hidden className="pointer-events-none absolute z-30 -translate-x-1/2" style={{ left: Math.min(860, Math.max(100, toast.x)), top: toast.y }}>
          <span className="block whitespace-nowrap rounded-lg border-2 border-town-ink bg-white px-3 py-1 font-body text-[12px] font-bold text-town-ink shadow-[0_6px_14px_rgba(31,42,68,.15)] motion-safe:animate-pop">
            {toast.text}
          </span>
        </span>
      )}

      {/* Legend */}
      <ul className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-6 rounded-full bg-town-ink px-6 py-1.5 font-display text-[12px] font-bold leading-none text-white" aria-label="Map legend">
        <li className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-town-status-green" />Completed</li>
        <li className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-town-gold" />Current</li>
        <li className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-town-status-gray" />Locked</li>
      </ul>
    </section>
  );
}
