import { useEffect, useState } from 'react';
import { MAP_TIP, PLACES, PLACE_NOTES } from '../../data/chapter1.js';
import { AlingNena, AteBea } from '../../components/Characters.jsx';
import { Icon } from '../../components/town.jsx';

/*
 * Brightville town map — the shared hub used by every map scene (1-2, 2-1, 3-1 and every return after
 * "Continue"). Drawn as one SVG in a 1200 x 675 viewBox (the 960 x 540 stage at 0.8 scale).
 * Only statuses, the guide and the HUD numbers come from the game state.
 */

const NAVY = '#1E2A4A';
const ROAD = 'M-20 372 C140 340 260 410 420 388 S700 340 860 378 S1100 410 1230 372';
const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/* ---------- Scenery ---------- */

function Ground() {
  return (
    <>
      <defs>
        <pattern id="bv-dots" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="12" r="2" fill="#A9DB82" />
          <circle cx="30" cy="32" r="2" fill="#A9DB82" />
        </pattern>
      </defs>
      <rect width="1200" height="675" fill="#C4EC9F" />
      <rect width="1200" height="675" fill="url(#bv-dots)" />
    </>
  );
}

function Road() {
  return (
    <>
      {/* pedestrian walkway along the south side: ROAD shifted down 55, pale paving with thin tile joints */}
      <g transform="translate(0 55)">
        <path d={ROAD} fill="none" stroke="#F9F1DD" strokeWidth="18" />
        <path d={ROAD} fill="none" stroke="#E0CFA6" strokeWidth="18" strokeDasharray="1.5 13" strokeLinecap="butt" />
      </g>
      <path d={ROAD} fill="none" stroke="#7A5FA8" strokeWidth="92" strokeLinecap="round" />
      <path d={ROAD} fill="none" stroke="#FFD3A0" strokeWidth="84" strokeLinecap="round" />
      <path d={ROAD} fill="none" stroke="#fff" strokeWidth="3.5" strokeDasharray="16 14" />
    </>
  );
}

function Bus({ still }) {
  const body = (
    <g transform="translate(0 -23) scale(1.55)">
      <rect x="-36" y="-15" width="72" height="30" rx="8" fill="#F6C65B" stroke={NAVY} strokeWidth="2.5" />
      {[-28, -10, 8].map((x) => <rect key={x} x={x} y="-10" width="14" height="10" rx="2" fill="#D2E8F5" />)}
      <rect x="25" y="-10" width="7" height="14" rx="2" fill="#D2E8F5" />
      <circle cx="-20" cy="15" r="6" fill={NAVY} /><circle cx="-20" cy="15" r="2.2" fill="#C9CEDA" />
      <circle cx="20" cy="15" r="6" fill={NAVY} /><circle cx="20" cy="15" r="2.2" fill="#C9CEDA" />
    </g>
  );
  if (still) return <g transform="translate(300 376)">{body}</g>;
  return (
    <g>
      <animateMotion dur="28s" repeatCount="indefinite" rotate="auto" path={ROAD} />
      {body}
    </g>
  );
}

/**
 * Six path lights alternating north / south of the road. [x, road centre y, offset]: the pole's base sits at
 * road centre + offset (north −56, just above the purple edge; south +80, just below the walkway).
 */
const LIGHTS = [[100, 365, -56], [300, 390, 80], [450, 385, -56], [680, 358, 80], [880, 385, -56], [1060, 399, 80]];

function PathLights() {
  return LIGHTS.map(([x, cy, off]) => {
    const by = cy + off;
    return (
      <g key={x}>
        <ellipse cx={x} cy={by} rx="9" ry="3" fill="#2C5A2E" fillOpacity=".25" />
        <rect x={x - 3} y={by - 24} width="6" height="24" rx="3" fill="#2A3558" />
        <circle cx={x} cy={by - 27} r="8" fill="#F4C95D" />
        <circle cx={x - 2.5} cy={by - 29.5} r="2.5" fill="#FFF3B0" />
      </g>
    );
  });
}

function Duck() {
  return (
    <g>
      <path d="M-12 -2 l-8 -6 l2 9 z" fill="#FFD54F" />
      <ellipse cx="0" cy="0" rx="13" ry="8" fill="#FFD54F" />
      <ellipse cx="-2" cy="-1" rx="6.5" ry="4" fill="#F2C230" />
      <circle cx="9" cy="-9" r="6" fill="#FFD54F" />
      <path d="M14 -10 l7 1.6 l-7 2.2 z" fill="#F2A53A" />
      <circle cx="10.5" cy="-10.5" r="1.3" fill={NAVY} />
    </g>
  );
}

function Pond({ still }) {
  return (
    <g transform="translate(400 200)">
      <ellipse rx="78" ry="46" fill="#8FD0EE" stroke="#fff" strokeWidth="6" />
      <ellipse cx="-22" cy="-16" rx="30" ry="9" fill="#B8E4F6" />
      {/* lily pad with a pink flower */}
      <path d="M40 18 m-13 0 a13 9 0 1 0 26 0 a13 9 0 1 0 -26 0 M40 18 l11 -5" fill="#4CAF6A" stroke="#4CAF6A" strokeWidth="1" />
      <circle cx="44" cy="14" r="3.5" fill="#F49AC1" /><circle cx="48" cy="16" r="3.5" fill="#F49AC1" /><circle cx="45" cy="18" r="3.5" fill="#F49AC1" />
      <circle cx="45.6" cy="16" r="1.8" fill="#FFD54F" />
      {/* duck swims back and forth in the middle of the pond */}
      <g transform="translate(0 6)">
        {still ? <Duck /> : (
          <g>
            <animateTransform attributeName="transform" type="translate" values="-36 0; 36 0; -36 0" keyTimes="0;0.5;1" calcMode="spline" keySplines=".45 0 .55 1; .45 0 .55 1" dur="15s" repeatCount="indefinite" />
            <ellipse cx="0" cy="8" rx="8" ry="2.5" fill="none" stroke="#fff" strokeWidth="1.5">
              <animate attributeName="rx" values="8;20" dur="2s" repeatCount="indefinite" />
              <animate attributeName="ry" values="2.5;5" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values=".7;0" dur="2s" repeatCount="indefinite" />
            </ellipse>
            <g>
              <animateTransform attributeName="transform" type="scale" values="1 1; -1 1" keyTimes="0;0.5" calcMode="discrete" dur="15s" repeatCount="indefinite" />
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0; 0 -2; 0 0" dur="1.6s" repeatCount="indefinite" />
                <Duck />
              </g>
            </g>
          </g>
        )}
      </g>
    </g>
  );
}

/** Layered tree; (x, y) is the centre of the canopy. */
function Tree({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="48" rx="30" ry="7" fill="#2E5A2E" opacity=".18" />
      <rect x="-6" y="10" width="12" height="38" rx="3" fill="#8A5A3C" />
      <rect x="0" y="10" width="6" height="38" rx="2" fill="#6E4630" />
      <circle cx="-19" cy="6" r="23" fill="#2E9A48" />
      <circle cx="19" cy="6" r="23" fill="#2E9A48" />
      <circle cx="0" cy="-14" r="27" fill="#2E9A48" />
      <circle cx="-15" cy="-3" r="20" fill="#45BC57" />
      <circle cx="15" cy="-1" r="20" fill="#3FB152" />
      <circle cx="0" cy="-19" r="20" fill="#52C862" />
      <ellipse cx="0" cy="16" rx="28" ry="9" fill="#2E9A48" opacity=".55" />
      <circle cx="-12" cy="-18" r="7.5" fill="#86E58D" />
      <circle cx="6" cy="-28" r="5" fill="#9AEBA0" />
      <circle cx="-21" cy="-5" r="3.5" fill="#B4F3B8" />
    </g>
  );
}

const TREES = [[40, 110], [1160, 110], [40, 500], [1160, 490, 1.1], [402, 420, 0.9], [340, 120, 0.8], [870, 120, 0.8]];

function Flower({ x, y, color }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <line x1="0" y1="0" x2="0" y2="14" stroke="#4CAF6A" strokeWidth="2.5" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 4.5} cy={Math.sin((a * Math.PI) / 180) * 4.5 - 1} r="4" fill={color} />)}
      <circle cx="0" cy="-1" r="2.8" fill="#FFD54F" />
    </g>
  );
}

function Garden() {
  const colors = ['#F49AC1', '#FFD54F', '#FFFFFF', '#C3A6F0'];
  const top = [-60, -30, 0, 30, 60];
  const bottom = [-45, -15, 15, 45];
  return (
    <g transform="translate(800 196) translate(18 6)">
      {top.map((x, i) => <Flower key={`t${x}`} x={x} y={-18} color={colors[i % 4]} />)}
      {bottom.map((x, i) => <Flower key={`b${x}`} x={x} y={4} color={colors[(i + 2) % 4]} />)}
      {/* bench */}
      <rect x="-34" y="34" width="68" height="7" rx="3" fill="#A86B3C" />
      <rect x="-34" y="26" width="68" height="5" rx="2.5" fill="#B9834F" />
      <rect x="-28" y="41" width="5" height="10" fill="#7A5A44" />
      <rect x="23" y="41" width="5" height="10" fill="#7A5A44" />
    </g>
  );
}

function SwingSet() {
  return (
    <g transform="translate(400 540)">
      <ellipse cx="0" cy="2" rx="62" ry="7" fill="#2E5A2E" opacity=".15" />
      <g stroke="#7A5A44" strokeWidth="6" strokeLinecap="round">
        <line x1="-52" y1="-62" x2="52" y2="-62" />
        <line x1="-52" y1="-62" x2="-64" y2="0" /><line x1="-52" y1="-62" x2="-40" y2="0" />
        <line x1="52" y1="-62" x2="40" y2="0" /><line x1="52" y1="-62" x2="64" y2="0" />
      </g>
      <g stroke="#5B4636" strokeWidth="1.8">
        <line x1="-30" y1="-62" x2="-30" y2="-20" /><line x1="-10" y1="-62" x2="-10" y2="-20" />
        <line x1="10" y1="-62" x2="10" y2="-20" /><line x1="30" y1="-62" x2="30" y2="-20" />
      </g>
      <rect x="-33" y="-21" width="26" height="6" rx="3" fill="#E5484D" />
      <rect x="7" y="-21" width="26" height="6" rx="3" fill="#4F95CC" />
    </g>
  );
}

function Fountain() {
  return (
    <g transform="translate(800 498)">
      <circle r="46" fill="#8FD0EE" stroke="#fff" strokeWidth="6" />
      <circle r="15" fill="#fff" />
      <path d="M0 -4 C -3 -16 -2 -26 0 -34 C 2 -26 3 -16 0 -4 Z" fill="#4FA8DD" />
      <circle cx="-9" cy="-24" r="2.5" fill="#4FA8DD" /><circle cx="9" cy="-22" r="2.5" fill="#4FA8DD" />
      {[[-26, -10], [24, 6], [-18, 20], [22, -20]].map(([x, y]) => (
        <path key={`${x}${y}`} d={`M${x} ${y - 5} l1.4 3.6 3.6 1.4 -3.6 1.4 -1.4 3.6 -1.4 -3.6 -3.6 -1.4 3.6 -1.4z`} fill="#fff" />
      ))}
    </g>
  );
}

/* ---------- Buildings (local coordinates: base at y = 0, centred on x = 0; 170 x 140) ---------- */

const WIN = '#D2E8F5';
const Window = ({ x, y, w, h }) => (
  <g><rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx="3" fill="#fff" /><rect x={x} y={y} width={w} height={h} rx="2" fill={WIN} /></g>
);

function BuildingArt({ id }) {
  switch (id) {
    case 'grocery':
      return (
        <g>
          <rect x="-78" y="-108" width="156" height="108" fill="#FCE5C8" />
          <rect x="-85" y="-128" width="170" height="22" rx="4" fill="#C0444A" />
          {Array.from({ length: 8 }, (_, i) => {
            const x = -85 + i * 21.25;
            const c = i % 2 ? '#fff' : '#E8636A';
            return (
              <g key={i}>
                <rect x={x} y="-106" width="21.25" height="12" fill={c} />
                <path d={`M${x} -94 a10.625 10.625 0 0 0 21.25 0 Z`} fill={c} />
              </g>
            );
          })}
          <Window x={-64} y={-72} w={72} h={46} />
          <rect x="22" y="-68" width="30" height="68" fill="#8A5A3C" />
          <rect x="27" y="-62" width="20" height="20" rx="2" fill={WIN} />
          <rect x="56" y="-22" width="26" height="22" fill="#D9A066" />
          <rect x="60" y="-36" width="20" height="14" fill="#E4B47C" />
          <circle cx="64" cy="-39" r="4" fill="#E5484D" />
          <circle cx="71" cy="-40" r="4" fill="#F9C846" />
          <circle cx="78" cy="-39" r="4" fill="#4CAF6A" />
        </g>
      );
    case 'home':
      return (
        <g>
          <rect x="34" y="-136" width="20" height="40" fill="#A04A47" />
          <rect x="-70" y="-82" width="140" height="82" fill="#F5E6C8" />
          <polygon points="-85,-74 0,-140 85,-74" fill="#D6665F" />
          <Window x={-56} y={-60} w={28} h={24} />
          <Window x={28} y={-60} w={28} h={24} />
          <rect x="-14" y="-52" width="28" height="52" fill="#8A5A3C" />
          <circle cx="8" cy="-26" r="2.8" fill="#F6C65B" />
          <rect x="72" y="-30" width="5" height="30" fill="#8A5A3C" />
          <rect x="64" y="-45" width="22" height="16" rx="5" fill="#D04A55" />
        </g>
      );
    case 'cafe':
      return (
        <g>
          <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75">
            <path d="M48 -128 q-6 -9 0 -16 q6 -7 0 -14" />
            <path d="M64 -128 q-6 -9 0 -16 q6 -7 0 -14" />
          </g>
          <rect x="-78" y="-110" width="156" height="110" fill="#C98A4B" />
          <rect x="-85" y="-126" width="170" height="20" rx="4" fill="#7A4A2A" />
          <rect x="-36" y="-98" width="72" height="22" rx="5" fill="#fff" />
          <text x="0" y="-81" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="16" fill={NAVY}>CAFE</text>
          <rect x="-68" y="-64" width="96" height="64" fill="#5A3420" />
          <rect x="-62" y="-58" width="40" height="30" rx="2" fill="#FFD98A" />
          <rect x="-16" y="-58" width="38" height="30" rx="2" fill="#FFD98A" />
          <rect x="36" y="-66" width="32" height="66" fill="#3E2414" />
          <circle cx="60" cy="-32" r="2.5" fill="#FFD98A" />
        </g>
      );
    case 'townhall':
      return (
        <g>
          <rect x="66" y="-176" width="4" height="60" fill={NAVY} />
          <path d="M70 -174 h26 l-7 8 7 8 h-26 z" fill="#D04A55" />
          <rect x="-78" y="-110" width="156" height="110" fill="#2D4A9A" />
          <rect x="-85" y="-124" width="170" height="18" rx="3" fill="#9AA3B5" />
          <circle cx="0" cy="-84" r="15" fill="#fff" />
          <path d="M0 -84 V-94 M0 -84 H7" stroke={NAVY} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="-20" y="-62" width="40" height="62" fill="#B7BECC" />
          <line x1="0" y1="-62" x2="0" y2="0" stroke="#9AA3B5" strokeWidth="2" />
          <Window x={-64} y={-74} w={30} h={28} />
          <Window x={34} y={-74} w={30} h={28} />
        </g>
      );
    case 'bank':
      return (
        <g>
          <polygon points="-85,-100 0,-140 85,-100" fill="#FFD23F" />
          <circle cx="0" cy="-117" r="11" fill="#fff" />
          <text x="0" y="-112" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="14" fill="#FF9F1C">₱</text>
          <rect x="-82" y="-100" width="164" height="22" fill="#FF9F1C" />
          <rect x="-30" y="-97" width="60" height="16" rx="6" fill="#fff" stroke={NAVY} strokeWidth="2.5" />
          <text x="0" y="-84.5" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="13" fill={NAVY}>BANK</text>
          <rect x="-74" y="-78" width="148" height="66" fill="#FFF1B8" />
          {[-64, -32, 0, 32, 64].map((x) => <rect key={x} x={x - 6} y="-78" width="12" height="66" fill="#fff" />)}
          <rect x="-13" y="-50" width="26" height="38" rx="2" fill="#22B8A8" />
          <rect x="-82" y="-12" width="164" height="12" rx="3" fill="#FFC2D6" />
        </g>
      );
    case 'mall':
      return (
        <g>
          <rect x="-80" y="-110" width="160" height="110" fill="#A855E8" />
          <rect x="-85" y="-126" width="170" height="20" rx="4" fill="#F0359B" />
          <rect x="-34" y="-98" width="68" height="22" rx="5" fill="#FFB3E0" />
          <text x="0" y="-81" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="16" fill={NAVY}>MALL</text>
          <rect x="-70" y="-66" width="140" height="66" fill="#FF8FCB" />
          {[-64, -20, 24].map((x) => <rect key={x} x={x} y="-60" width="40" height="60" fill={WIN} />)}
        </g>
      );
    default:
      return null;
  }
}

/* ---------- Status ---------- */

const STATUS_TEXT = { completed: 'completed', current: 'current', locked: 'locked' };

/** completed > current (unlocked, not yet done) > locked */
export function statusOf(id, game) {
  if ((game.completed || []).includes(id)) return 'completed';
  if ((game.unlocked || []).includes(id)) return 'current';
  return 'locked';
}

function StatusIcon({ status, x, y }) {
  if (status === 'completed') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r="10" fill="#4CAF6A" />
        <path d="M-4.5 0.5 l3 3 l6 -6.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
  if (status === 'current') {
    return (
      <g transform={`translate(${x} ${y})`}>
        <circle r="10" fill="#F2A53A" />
        <text y="5" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="14" fill={NAVY}>!</text>
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="10" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />
      <rect x="-4.5" y="-1" width="9" height="7" rx="1.5" fill="#9AA3B5" />
      <path d="M-3 -1 v-2.5 a3 3 0 0 1 6 0 v2.5" fill="none" stroke="#9AA3B5" strokeWidth="1.6" />
    </g>
  );
}

function Label({ name, status, popLock }) {
  const w = name.length * 10 + 62;
  return (
    <g transform="translate(0 22)">
      <rect x={-w / 2} y="-16" width={w} height="32" rx="16" fill="#3A4466" />
      <StatusIcon status={status} x={-w / 2 + 19} y={0} />
      {popLock && <g className="map-unlock-pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}><StatusIcon status="locked" x={-w / 2 + 19} y={0} /></g>}
      <text x={-w / 2 + 36} y="5.5" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="15" fill="#fff">{name}</text>
    </g>
  );
}

function Building({ place, status, shaking, unlocking, onTap }) {
  const PlaceIcon = Icon[place.icon];
  const isCurrent = status === 'current';
  const desaturate = status === 'locked' || unlocking === 'start';
  const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(); } };
  return (
    <g transform={`translate(${place.x} ${place.y})`}>
      <g
        role="button"
        tabIndex={0}
        aria-label={`${place.label}, ${STATUS_TEXT[status]}`}
        onClick={onTap}
        onKeyDown={onKey}
        className={`map-bldg is-${status}`}
      >
        <g className={shaking ? 'map-shake' : ''}>
          <ellipse className="map-patch" cx="0" cy="-62" rx="122" ry="84" fill="#DAF6BE" fillOpacity=".5" />
          {isCurrent && <ellipse className="map-ring" cx="0" cy="0" rx="130" ry="20" fill="none" stroke="#F2B84B" strokeWidth="7" />}
          <ellipse cx="0" cy="0" rx="100" ry="11" fill="#BAC8A6" />
          <g className="map-art" style={{ filter: desaturate ? 'saturate(.75)' : 'none' }}>
            <BuildingArt id={place.id} />
          </g>
          {/* icon badge */}
          <circle cx="0" cy="-170" r="25" fill="#fff" stroke={NAVY} strokeWidth="4" />
          <g style={{ color: NAVY }}>
            <PlaceIcon x="-13" y="-183" width="26" height="26" strokeWidth={2.5} />
          </g>
          {isCurrent && (
            <>
              <circle cx="112" cy="-176" r="17" fill="#F2A53A" stroke={NAVY} strokeWidth="3.5" />
              <text x="112" y="-169" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="20" fill={NAVY}>!</text>
            </>
          )}
        </g>
      </g>
      <Label name={place.label} status={status} popLock={unlocking !== null && unlocking !== undefined} />
    </g>
  );
}

/* ---------- HUD + legend ---------- */

function Hud({ xp, onLockInfo }) {
  const lvl = Math.floor(xp / 100) + 1;
  const into = xp - (lvl - 1) * 100;
  const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onLockInfo(); } };
  return (
    <>
      <g aria-label={`Level ${lvl}, ${into} of 100 XP`} role="img">
        <rect x="8" y="8" width="224" height="52" rx="26" fill={NAVY} stroke="#F6C65B" strokeWidth="4" />
        <circle cx="36" cy="34" r="18" fill="#4DB6AC" />
        <text x="36" y="40" textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="17" fill="#fff">{lvl}</text>
        <text x="62" y="31" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="15" fill="#fff" xmlSpace="preserve">{`Level ${lvl}  ${into} / 100 XP`}</text>
        <rect x="62" y="40" width="156" height="6" rx="3" fill="#fff" fillOpacity=".25" />
        <rect x="62" y="40" width={(156 * into) / 100} height="6" rx="3" fill="#F6C65B" />
      </g>
      <g role="button" tabIndex={0} aria-label="Locked places open as you earn XP" onClick={onLockInfo} onKeyDown={onKey} className="map-bldg">
        <circle className="map-patch" cx="1146" cy="46" r="30" fill="#F6C65B" stroke={NAVY} strokeWidth="4" />
        <g style={{ color: NAVY }}><Icon.lock x="1133" y="33" width="26" height="26" strokeWidth={2.6} /></g>
      </g>
    </>
  );
}

function Legend() {
  return (
    <g aria-label="Map legend" role="img">
      <rect x="390" y="654" width="420" height="24" rx="12" fill={NAVY} />
      {[['#4CAF6A', 'Completed', 452], ['#F6C65B', 'Current', 586], ['#9AA3B5', 'Locked', 700]].map(([c, t, x]) => (
        <g key={t}>
          <circle cx={x} cy="665" r="5.5" fill={c} />
          <text x={x + 11} y="670" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="14" fill="#fff">{t}</text>
        </g>
      ))}
    </g>
  );
}

/* ---------- Map ---------- */

/**
 * Town map. Config comes from `game` (completed / unlocked / xp). Ate Bea and her tip show in Chapter 1
 * (while the Grocery is current). `celebrate` = id of a place just unlocked: its padlock pops off, it
 * saturates, and a "{Name} unlocked!" toast plays once.
 */
export default function TownMap({ game, playable, onVisit, celebrate = null, onCelebrated }) {
  const [toast, setToast] = useState(null);
  const [shaking, setShaking] = useState(null);
  const [unlocking, setUnlocking] = useState(null); // { id, phase: 'start' | 'saturate' }
  const [still] = useState(reduceMotion);
  const statuses = Object.fromEntries(PLACES.map((p) => [p.id, statusOf(p.id, game)]));
  const current = PLACES.find((p) => statuses[p.id] === 'current');
  const showGuide = statuses.grocery === 'current';

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const p = PLACES.find((x) => x.id === celebrate);
    if (!p) return undefined;
    setUnlocking({ id: p.id, phase: 'start' });
    setToast({ text: `${p.label} unlocked!`, key: Date.now() });
    const t1 = setTimeout(() => setUnlocking({ id: p.id, phase: 'saturate' }), 350);
    const t2 = setTimeout(() => { setUnlocking(null); onCelebrated?.(); }, 1300);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [celebrate]); // eslint-disable-line react-hooks/exhaustive-deps

  function tap(p) {
    const status = statuses[p.id];
    if (status === 'current') {
      if (playable.includes(p.id)) return onVisit(p.id);
      return setToast({ text: PLACE_NOTES[p.id] || `${p.label} opens in a later chapter!`, key: Date.now() });
    }
    if (status === 'completed') return setToast({ text: 'Already done!', key: Date.now() });
    setShaking(p.id);
    setTimeout(() => setShaking(null), 420);
    return setToast({ text: current ? `Not yet! Visit the ${current.label} first.` : 'Earn XP to unlock', key: Date.now() });
  }

  return (
    <section className="absolute inset-0 overflow-hidden bg-[#1E2A4A]" aria-label="Town map">
      <svg viewBox="0 0 1200 675" className="absolute inset-0 h-full w-full">
        <Ground />
        <Road />
        <Bus still={still} />
        <PathLights />
        <Pond still={still} />
        {TREES.map(([x, y, s]) => <Tree key={`${x}-${y}`} x={x} y={y} s={s} />)}
        {PLACES.map((p) => (
          <Building
            key={p.id}
            place={p}
            status={statuses[p.id]}
            shaking={shaking === p.id}
            unlocking={unlocking?.id === p.id ? unlocking.phase : null}
            onTap={() => tap(p)}
          />
        ))}
        {/* Aling Nena on the grass just right of the Grocery: clear of its door, awning and crates,
            and of the duck's swimming path (x ≥ 364). */}
        <g className="motion-safe:animate-idle">
          <AlingNena x="290" y="163" width="72" height="120" />
        </g>
        <Garden />
        <SwingSet />
        <Fountain />
        <Hud xp={game.xp} onLockInfo={() => setToast({ text: 'Locked places open as you earn XP', key: Date.now() })} />
        <Legend />
        {/* the current place's bouncing arrow is drawn last so the HUD never hides it */}
        {current && (
          <g transform={`translate(${current.x} ${current.y})`} aria-hidden>
            <g className="map-arrow">
              <path d="M-11 -222 h22 l-11 13 z" fill="#F2A53A" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
            </g>
          </g>
        )}
      </svg>

      {/* Chapter 1 guide (bottom-left) */}
      {showGuide && (
        <>
          <div className="pointer-events-none absolute left-[-15px] top-[281px] motion-safe:animate-idle" aria-hidden><AteBea className="h-[260px]" /></div>
          <p className="absolute left-[115px] top-[270px] w-[154px] rounded-2xl border-2 bg-white px-3 py-2 font-body text-[12px] font-extrabold leading-snug text-town-ink shadow-[0_6px_14px_rgba(31,42,68,.15)]" style={{ borderColor: NAVY }}>
            {MAP_TIP}
            <span aria-hidden className="absolute -left-[9px] bottom-3 h-4 w-4 rotate-45 border-b-2 border-l-2 bg-white" style={{ borderColor: NAVY }} />
          </p>
        </>
      )}

      {/* Toast */}
      <p role="status" aria-live="polite" className="sr-only">{toast?.text}</p>
      {toast && (
        <span key={toast.key} aria-hidden className="pointer-events-none absolute left-1/2 top-[56px] z-30 -translate-x-1/2">
          <span className="block whitespace-nowrap rounded-xl border-2 border-town-ink bg-white px-4 py-1.5 font-body text-[13px] font-extrabold text-town-ink shadow-[0_6px_14px_rgba(31,42,68,.18)] motion-safe:animate-pop">
            {toast.text}
          </span>
        </span>
      )}
    </section>
  );
}
