import { useEffect, useState } from 'react';
import { useSound } from '../../audio/SoundContext.jsx';
import { MAP_TIP, PLACES, PLACE_NOTES } from '../../data/chapter1.js';
import { mapDone, playerName } from '../../data/finale.js';

import { AlingNena, AteBea, Avatar } from '../../components/Characters.jsx';
import { BrokeAvatar } from '../../components/BrokeAvatar.jsx';

import { Icon, Pill, TownCard } from '../../components/town.jsx';
import { EdgeScene } from '../../components/SkyFrame.jsx';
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

/**
 * A traditional Philippine jeepney, side view facing its direction of travel (drawn from the reference): long red body
 * with orange-and-yellow swooshes and a blue lower trim, open window bays with chrome posts, red roof with a yellow lip,
 * a blue-white-red sign board, long hood with a chrome grille, round headlight, bull-bar bumper, white zigzag skirt,
 * and the sun-and-stars side decoration. Same footprint as the old bus (~112 x 50 map units).
 */
function Jeepney({ still }) {
  const chrome = '#C9CED6';
  const body = (
    <g transform="translate(0 -11.5) scale(1.08)" strokeLinejoin="round">
      {/* roof sign board (flag colours) and roof */}
      <path d="M16 -36 H38 L41 -29 H16 Z" fill="#2D4FA0" stroke={NAVY} strokeWidth="1.2" />
      <path d="M16 -32.5 H39.5 L41 -29 H16 Z" fill="#D9372B" />
      <path d="M16 -36 L23 -32.5 L16 -29 Z" fill="#fff" />
      <circle cx="18.6" cy="-32.5" r="1.2" fill="#F5C04A" />
      <path d="M-48 -31 H40 Q44 -31 44 -27 H-48 Z" fill="#D9372B" stroke={NAVY} strokeWidth="1.4" />
      <rect x="-48" y="-27" width="92" height="2.6" fill="#F5C04A" />
      {/* open window bays with chrome posts */}
      <rect x="-46" y="-24.5" width="66" height="12" fill="#F7B24A" />
      <rect x="-46" y="-24.5" width="66" height="12" fill="none" stroke={NAVY} strokeWidth="1" />
      {[-46, -33, -20, -7, 6, 19].map((x) => <rect key={x} x={x - 0.9} y="-24.5" width="1.8" height="12" fill={chrome} />)}
      {/* windshield, mirror */}
      <path d="M20 -24.5 H31 L34 -12.5 H20 Z" fill="#CFE6F5" stroke={NAVY} strokeWidth="1.2" />
      <path d="M33 -20 l5 -3" stroke={chrome} strokeWidth="1.2" /><rect x="37" y="-25" width="3" height="4" rx="1" fill={NAVY} />
      {/* main body: red, yellow route strip, orange swoosh */}
      <path d="M-48 -12.5 H34 L36 -9 V7 H-48 Z" fill="#E03C2E" stroke={NAVY} strokeWidth="1.4" />
      <rect x="-46" y="-12" width="66" height="3.4" fill="#F5C04A" />
      {[-42, -32, -22, -12, -2, 8].map((x) => <rect key={x} x={x} y="-11" width="6" height="1.2" rx=".6" fill="#7A2A1E" opacity=".7" />)}
      <path d="M-46 4 C-34 -6 -16 -4 -6 -6 C4 -8 14 -4 20 -6 L20 -2 C10 1 0 -3 -10 0 C-22 3 -36 2 -46 7 Z" fill="#F7A23C" />
      {/* sun and three stars */}
      <circle cx="-12" cy="-3" r="3.2" fill="#F5C04A" />
      {Array.from({ length: 8 }, (_, i) => <line key={i} x1="-12" y1="-7.3" x2="-12" y2="-8.8" stroke="#F5C04A" strokeWidth="1" transform={`rotate(${i * 45} -12 -3)`} />)}
      {[-1, 6, 13].map((x) => <path key={x} d={`M${x} -4.4 l1 2 2.2 .3 -1.6 1.5 .4 2.2 -2 -1.1 -2 1.1 .4 -2.2 -1.6 -1.5 2.2 -.3z`} fill="#F5C04A" />)}
      {/* long hood with flame stripe, chrome grille, headlight */}
      <path d="M34 -9 H50 Q54 -9 54 -5 V7 H34 Z" fill="#E03C2E" stroke={NAVY} strokeWidth="1.4" />
      <path d="M35 -5 L42 -7 L39 -4 L47 -6 L44 -2 L51 -4" fill="none" stroke="#F5C04A" strokeWidth="1.4" />
      <rect x="51" y="-7" width="5" height="13" rx="1" fill={chrome} stroke={NAVY} strokeWidth="1" />
      {[52.5, 54.5].map((x) => <line key={x} x1={x} y1="-5.5" x2={x} y2="4.5" stroke="#8C97A3" strokeWidth=".7" />)}
      <circle cx="49" cy="-6" r="2.6" fill="#FFF8E6" stroke={chrome} strokeWidth="1.2" />
      {/* blue lower trim, white zigzag skirt, bull-bar bumper */}
      <rect x="-48" y="6" width="104" height="3.4" fill="#2D4FA0" stroke={NAVY} strokeWidth="1" />
      <path d={`M-40 9.4 ${Array.from({ length: 12 }, (_, i) => `L${-38 + i * 5} 13 L${-36 + i * 5} 9.4`).join(' ')}`} fill="#fff" stroke="#E3E6EC" strokeWidth=".5" />
      <path d="M52 3 Q60 3 60 8 Q60 12 54 12 H50" fill="none" stroke={chrome} strokeWidth="2.2" strokeLinecap="round" />
      {/* blue fenders and wheels */}
      <path d="M-40 7 a10 9 0 0 1 20 0" fill="#2D4FA0" stroke={NAVY} strokeWidth="1" />
      <path d="M30 7 a10 9 0 0 1 20 0" fill="#2D4FA0" stroke={NAVY} strokeWidth="1" />
      <circle cx="-30" cy="11" r="7" fill="#2B2F3A" /><circle cx="-30" cy="11" r="3" fill={chrome} />
      <circle cx="40" cy="11" r="7" fill="#2B2F3A" /><circle cx="40" cy="11" r="3" fill={chrome} />
    </g>
  );
  if (still) return <g transform="translate(300 376)">{body}</g>;
  return (
    <g>
      <animateMotion dur={`${TRIP}s`} repeatCount="indefinite" rotate="auto" path={ROAD} />
      {body}
    </g>
  );
}

/** Seconds for one trip along the road, and how far (in seconds) the e-trike trails the jeepney: ~5.2s keeps a
    clear gap of about two e-trike lengths between them. */
const TRIP = 28;
const TRAIL = 5.2;

/**
 * Electric tricycle following the jeepney (drawn from the e-bike reference), side view facing its direction of
 * travel: red body and front cowl, dark brown curved canopy on black posts, clear windshield, mirror and headlight,
 * black seat, railed rear cargo bay with blue water gallons; the driver wears a navy cap, a grey shirt with a green
 * towel on his shoulders, and dark trousers, smiling with his eyes closed.
 */
function ETrike({ still }) {
  const ink = NAVY;
  const skin = '#F3C9A4';
  const gallon = (x, y, r = 0) => (
    <g transform={`rotate(${r} ${x + 6} ${y + 8})`}>
      <rect x={x} y={y} width="12" height="15" rx="3" fill="#8EC3EE" stroke="#4F95CC" strokeWidth=".9" />
      <rect x={x + 4} y={y - 2.5} width="4" height="3" rx="1" fill="#3A7CC0" />
      <line x1={x + 2} y1={y + 5} x2={x + 10} y2={y + 5} stroke="#BFE0F5" strokeWidth=".8" />
    </g>
  );
  const body = (
    <g transform="translate(0 -1)" strokeLinejoin="round" strokeLinecap="round">
      {/* canopy: posts, windshield, curved roof */}
      <line x1="-33" y1="-43" x2="-33" y2="-4" stroke="#1B1B22" strokeWidth="1.4" />
      <line x1="-6" y1="-44" x2="-6" y2="-6" stroke="#1B1B22" strokeWidth="1.4" />
      <path d="M22 -44 Q30 -32 20 -17" fill="none" stroke="#4A2B2E" strokeWidth="1.6" />
      <path d="M21 -42 Q27 -31 19 -18 L17 -19 Q24 -31 19 -41 Z" fill="#CFE6F5" opacity=".8" />
      <path d="M-37 -45 Q-6 -49 22 -46 Q27 -45 25 -42 Q-6 -45 -37 -42 Z" fill="#4A2B2E" stroke={ink} strokeWidth=".9" />
      {/* rear cargo bay with water gallons and a black railing */}
      {gallon(-34, -21)}
      {gallon(-22, -21)}
      {gallon(-31, -36, -24)}
      <path d="M-36 -24 H-10 M-36 -16 H-10 M-36 -24 V-8 M-10 -24 V-8" fill="none" stroke="#1B1B22" strokeWidth="1.2" />
      {/* body, rear fender, front cowl, seat */}
      <path d="M-37 -9 H8 L14 -3 V2 H-37 Z" fill="#D9372B" stroke={ink} strokeWidth="1" />
      <path d="M-31 2 a9 8 0 0 1 18 0" fill="#9E2A20" />
      <path d="M8 -9 L16 -21 L21 -19 L15 -3 Z" fill="#D9372B" stroke={ink} strokeWidth="1" />
      <rect x="-6" y="-13" width="14" height="4" rx="1.5" fill="#1B1B22" />
      {/* driver: dark trousers and shoes, grey shirt, green towel, arms to the handlebar, head with cap */}
      <path d="M1 -13 L12 -12 L13 -3" fill="none" stroke="#2F2A36" strokeWidth="4.5" />
      <ellipse cx="15" cy="-2" rx="3.5" ry="1.8" fill="#2F2A36" />
      <path d="M-4 -14 Q-5 -27 2 -28 Q9 -27 8 -14 Z" fill="#8C8F99" />
      <path d="M-3 -26 Q3 -23 8 -26 L7 -22 Q2 -20 -3 -22 Z" fill="#5FA86B" />
      <path d="M5 -24 L13 -20 L17 -22" fill="none" stroke={skin} strokeWidth="2.6" />
      <circle cx="2" cy="-33" r="5.6" fill={skin} />
      <path d="M-3.8 -34 Q-4 -41 2 -41 Q8 -41 7.6 -35 Z" fill="#2B2F44" />
      <path d="M6 -36 Q10 -36 11 -34.5 L7 -34.5 Z" fill="#2B2F44" />
      <path d="M2.4 -33.5 q1.2 -1.2 2.4 0" fill="none" stroke={ink} strokeWidth=".8" />
      <circle cx="5.2" cy="-31" r="1.2" fill="#F29A8A" opacity=".7" />
      <path d="M3 -30 q1.6 1.2 3 0" fill="none" stroke={ink} strokeWidth=".8" />
      {/* front fork, handlebar, mirror, headlight, mudguard */}
      <path d="M17 -21 L23 2" stroke="#9AA3B5" strokeWidth="1.8" />
      <path d="M14 -22 L19 -21" stroke="#1B1B22" strokeWidth="1.8" />
      <path d="M18 -22 L17 -29" stroke="#6B5B4B" strokeWidth=".9" /><circle cx="17" cy="-30" r="1.6" fill="#8C6B4F" />
      <rect x="19.5" y="-17" width="4" height="4" rx="1" fill="#1B1B22" /><circle cx="22.5" cy="-15" r="1.4" fill="#FFF8E6" />
      <path d="M15 1 a8 7 0 0 1 16 0" fill="none" stroke="#1B1B22" strokeWidth="1.6" />
      {/* wheels */}
      <circle cx="-22" cy="3" r="7" fill="#2B2F3A" /><circle cx="-22" cy="3" r="3" fill="#9AA3B5" />
      <circle cx="23" cy="3" r="7" fill="#2B2F3A" /><circle cx="23" cy="3" r="3" fill="#9AA3B5" />
    </g>
  );
  if (still) return <g transform="translate(140 366)">{body}</g>;
  return (
    <g>
      <animateMotion dur={`${TRIP}s`} begin={`${-(TRIP - TRAIL)}s`} repeatCount="indefinite" rotate="auto" path={ROAD} />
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
const BROKE_LINE = "I'm running low on money. Help me out!";
const WELCOME_LINE = 'Hey, where did you go? Come back and play!';

/** White thought cloud with a navy outline (outlines drawn first, fills on top so the inner seams vanish),
    trailing two small puffs down-left toward the player's head. Fills its 196 x 112 box. */
function ThoughtCloud() {
  const puffs = [[52, 52, 30], [88, 36, 32], [128, 38, 30], [158, 58, 26], [130, 74, 28], [90, 78, 28], [52, 76, 24]];
  return (
    <svg viewBox="0 0 196 112" className="absolute inset-0 h-full w-full">
      <g fill={NAVY}>{puffs.map(([x, y, r]) => <circle key={`o${x}${y}`} cx={x} cy={y} r={r + 2} />)}</g>
      <g fill="#fff">{puffs.map(([x, y, r]) => <circle key={`f${x}${y}`} cx={x} cy={y} r={r} />)}</g>
      <circle cx="20" cy="94" r="6" fill="#fff" stroke={NAVY} strokeWidth="2" />
      <circle cx="8" cy="106" r="3.6" fill="#fff" stroke={NAVY} strokeWidth="2" />
    </svg>
  );
}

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

function BackpackIcon() {
  return (
    <g transform="translate(1146 48)" strokeLinejoin="round" strokeLinecap="round">
      {/* transparent hit target so it's easy to click */}
      <rect x="-28" y="-32" width="56" height="64" fill="transparent" />
      {/* top handle */}
      <path d="M-8 -18 V-24 A8 8 0 0 1 8 -24 V-18" fill="none" stroke={NAVY} strokeWidth="4" />
      <path d="M-8 -18 V-24 A8 8 0 0 1 8 -24 V-18" fill="none" stroke="#E07A2E" strokeWidth="1.8" />
      {/* side pockets */}
      <rect x="-23" y="-2" width="8" height="20" rx="4" fill="#E07A2E" stroke={NAVY} strokeWidth="3" />
      <rect x="15" y="-2" width="8" height="20" rx="4" fill="#E07A2E" stroke={NAVY} strokeWidth="3" />
      {/* main body */}
      <rect x="-18" y="-17" width="36" height="41" rx="11" fill="#F9A844" stroke={NAVY} strokeWidth="3.2" />
      {/* top flap */}
      <path d="M-18 -6 Q-18 -17 0 -17 Q18 -17 18 -6 V1 Q18 9 0 9 Q-18 9 -18 1 Z" fill="#FFC55A" stroke={NAVY} strokeWidth="3.2" />
      {/* buckle & clasp */}
      <rect x="-4.5" y="2" width="9" height="10" rx="2.5" fill="#FFC55A" stroke={NAVY} strokeWidth="2.8" />
      <rect x="-2" y="5" width="4" height="4" rx="1" fill={NAVY} />
      <circle cx="0" cy="17" r="2.2" fill={NAVY} />
    </g>
  );
}

function Hud({ xp, onBag }) {
  const lvl = Math.floor(xp / 100) + 1;
  const into = xp - (lvl - 1) * 100;
  const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onBag(); } };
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
      <g role="button" tabIndex={0} aria-label="Open inventory" onClick={onBag} onKeyDown={onKey} className="map-bldg">
        <BackpackIcon />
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

function InventoryModal({ wallet, phoneFixed, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-40" role="dialog" aria-modal="true" aria-label="Inventory">
      <EdgeScene>
        <div className="absolute inset-0 grid place-items-center">
          <TownCard className="flex w-[660px] flex-col items-center px-8 pb-6 pt-5 text-center motion-safe:animate-pop">
            <h2 className="font-display text-[32px] font-extrabold leading-tight text-town-ink">Inventory</h2>

            <div className="mt-4 grid w-full grid-cols-2 gap-6">
              {/* Money card */}
              <div className="flex flex-col items-center rounded-2xl border-2 border-town-teal bg-town-mint px-5 pb-6 pt-3.5">
                <h3 className="font-display text-[17px] font-bold text-town-ink">Money</h3>
                <div className="mt-4 flex items-center gap-4">
                  <span aria-hidden className="grid h-16 w-16 place-items-center rounded-full bg-[#00B89E] font-display text-[34px] font-extrabold leading-none text-white">
                    ₱
                  </span>
                  <span className="font-display text-[38px] font-extrabold leading-none text-town-ink">
                    ₱{wallet}
                  </span>
                </div>
              </div>

              {/* Phone card */}
              <div className="flex flex-col items-center rounded-2xl border-2 border-town-orange bg-town-cream px-5 pb-4 pt-3.5">
                <h3 className="font-display text-[17px] font-bold text-town-ink">Phone</h3>
                <svg viewBox="0 0 80 120" className="mt-1.5 h-[112px] w-auto" aria-label={phoneFixed ? 'Phone' : 'Cracked phone'}>
                  <rect x="12" y="4" width="56" height="112" rx="11" fill="#13213D" />
                  <rect x="30" y="9" width="20" height="3" rx="1.5" fill="#465775" />
                  <rect x="17" y="16" width="46" height="88" rx="4" fill="#CBE6F2" />
                  {!phoneFixed && (
                    <g fill="none" stroke="#13213D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M32 16 L28 28 L40 42 L35 60 L24 94" />
                      <path d="M58 24 L51 34 L40 42 L48 56 L45 72 L56 88" />
                      <path d="M40 42 L29 52 L17 55" />
                      <path d="M29 52 L34 68" />
                      <path d="M45 72 L58 76" />
                    </g>
                  )}
                </svg>
              </div>
            </div>

            <Pill tone="orange" onClick={onClose} className="mt-5 h-[40px] min-w-[160px] text-[17px] font-extrabold">
              Back to game
            </Pill>
          </TownCard>
        </div>
      </EdgeScene>
    </div>
  );
}




/* ---------- Map ---------- */

/**
 * Town map. Config comes from `game` (completed / unlocked / xp). Ate Bea and her tip show in Chapter 1
 * (while the Grocery is current). `celebrate` = id of a place just unlocked: its padlock pops off, it
 * saturates, and a "{Name} unlocked!" toast plays once.
 */
/** Tapping a finished place: play its mini-game again (best stars are kept), or not now. */
function ReplayPrompt({ place, onPlay, onClose }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      className="absolute inset-0 z-40 grid place-items-center bg-town-ink/30 motion-safe:animate-fade"
      role="dialog"
      aria-modal="true"
      aria-labelledby="replay-title"
      onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <TownCard className="flex w-[340px] flex-col items-center px-7 pb-6 pt-5 text-center motion-safe:animate-pop">
        <h2 id="replay-title" className="font-display text-[24px] font-extrabold leading-tight text-town-ink">Play {place.label} again?</h2>
        <p className="mt-1 font-body text-[14px] font-semibold text-town-muted">Your best stars are kept.</p>
        <div className="mt-4 flex gap-3">
          <Pill tone="orange" autoFocus className="h-[38px] min-w-[130px] text-[16px] font-extrabold active:scale-[0.97]" onClick={onPlay}>Play again</Pill>
          <Pill tone="coral" className="h-[38px] min-w-[110px] text-[16px] font-extrabold active:scale-[0.97]" onClick={onClose}>Not now</Pill>
        </div>
      </TownCard>
    </div>
  );
}

export default function TownMap({ game, playable, onVisit, celebrate = null, onCelebrated, onFinale, broke = false, onBrokeSeen, welcome = false, onWelcomed }) {
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [replay, setReplay] = useState(null); // a completed place the player tapped: offer to play it again
  const [shaking, setShaking] = useState(null);
  const [unlocking, setUnlocking] = useState(null); // { id, phase: 'start' | 'saturate' }
  const play = useSound();
  const [still] = useState(reduceMotion);
  const statuses = Object.fromEntries(PLACES.map((p) => [p.id, statusOf(p.id, game)]));
  const current = PLACES.find((p) => statuses[p.id] === 'current');
  const allDone = PLACES.every((p) => statuses[p.id] === 'completed');
  const showBroke = broke && !welcome; // the welcome-back greeting goes first, the broke event right after it
  const showGuide = (statuses.grocery === 'current' || allDone) && !broke && !welcome;

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const p = PLACES.find((x) => x.id === celebrate);
    if (!p) return undefined;
    setUnlocking({ id: p.id, phase: 'start' });
    play('unlock');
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
    if (status === 'completed') return playable.includes(p.id) ? setReplay(p) : setToast({ text: 'Already done!', key: Date.now() });
    setShaking(p.id);
    setTimeout(() => setShaking(null), 420);
    return setToast({ text: current ? `Not yet! Visit the ${current.label} first.` : 'Earn XP to unlock', key: Date.now() });
  }

  return (
    <section className="absolute inset-0 overflow-hidden bg-[#1E2A4A]" aria-label="Town map">
      <svg viewBox="0 0 1200 675" className="absolute inset-0 h-full w-full">
        <Ground />
        <Road />
        <ETrike still={still} />
        <Jeepney still={still} />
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
        <Hud xp={game.xp} onBag={() => setBagOpen(true)} />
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
          <div className="pointer-events-none absolute left-[-15px] top-[281px] motion-safe:animate-idle" aria-hidden><AteBea mood={allDone ? 'happy' : 'smile'} className="h-[260px]" /></div>
          {/* the tip and its Next button share a column, so a longer name pushes the button down instead of under the bubble */}
          <div className="absolute left-[115px] top-[270px] flex w-[154px] flex-col items-start">
            <p className="relative w-full rounded-2xl border-2 bg-white px-3 py-2 font-body text-[12px] font-extrabold leading-snug text-town-ink shadow-[0_6px_14px_rgba(31,42,68,.15)] [overflow-wrap:anywhere]" style={{ borderColor: NAVY }}>
              {allDone ? mapDone(playerName(game.player)) : MAP_TIP}
              <span aria-hidden className="absolute -left-[9px] bottom-3 h-4 w-4 rotate-45 border-b-2 border-l-2 bg-white" style={{ borderColor: NAVY }} />
            </p>
            {allDone && onFinale && (
              <Pill tone="orange" className="ml-[31px] mt-[13px] h-[34px] min-w-[96px] text-[16px] font-extrabold" onClick={onFinale}>Next</Pill>
            )}
          </div>
        </>
      )}

      {/* Welcome back (away a day or more): the player leans in from the left edge, phone in hand, and calls you back. */}
      {replay && <ReplayPrompt place={replay} onPlay={() => { setReplay(null); onVisit(replay.id); }} onClose={() => setReplay(null)} />}

      {welcome && (
        <>
          <p role="status" className="sr-only">{`${playerName(game.player)}: ${WELCOME_LINE}`}</p>
          {/* peeking in from behind the left edge of the map (pose from the reference): a large figure slanted 32° from
              off-screen, so only the head, shoulders, arm and phone show; the legs and every cut edge stay off screen.
              The head sits beside the Grocery label, the phone at chest height, the cloud's puffs trail to the face. */}
          <div className="pointer-events-none absolute left-[-200px] top-[92px] motion-safe:animate-pop" aria-hidden>
            {/* the slant lives on an inner wrapper so the pop's transform doesn't cancel it */}
            <div className="origin-bottom rotate-[32deg]">
              <Avatar kind={game.player.avatar === 'girl' ? 'girl' : 'boy'} mood="worried" className="h-[364px]" />
            </div>
          </div>
          <div className="pointer-events-none absolute left-[176px] top-[104px] h-[150px] w-[262px] motion-safe:animate-pop motion-safe:[animation-delay:150ms]" aria-hidden>
            <ThoughtCloud />
            <p className="absolute inset-x-[42px] top-[46px] text-center font-body text-[14px] font-extrabold leading-snug text-town-ink">{WELCOME_LINE}</p>
          </div>
          <Pill tone="orange" className="absolute left-[268px] top-[262px] h-[30px] min-w-[84px] text-[14px] font-extrabold" onClick={onWelcomed}>Okay</Pill>
        </>
      )}

      {/* Broke event (three 1-star results): the player stands on the road, out of money, and asks for help. */}
      {showBroke && (
        <>
          <p role="status" className="sr-only">{`${playerName(game.player)}: ${BROKE_LINE}`}</p>
          <div className="pointer-events-none absolute left-[212px] top-[230px] motion-safe:animate-pop" aria-hidden>
            <BrokeAvatar kind={game.player.avatar === 'girl' ? 'girl' : 'boy'} className="h-[100px]" />
          </div>
          <div className="pointer-events-none absolute left-[262px] top-[146px] h-[112px] w-[196px] motion-safe:animate-pop motion-safe:[animation-delay:150ms]" aria-hidden>
            <ThoughtCloud />
            <p className="absolute inset-x-[30px] top-[30px] text-center font-body text-[12.5px] font-extrabold leading-snug text-town-ink">{BROKE_LINE}</p>
          </div>
          <Pill tone="orange" className="absolute left-[322px] top-[262px] h-[30px] min-w-[84px] text-[14px] font-extrabold" onClick={onBrokeSeen}>Okay</Pill>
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
        {bagOpen && (
        <InventoryModal
          wallet={game.wallet}
          phoneFixed={Boolean(game.completed?.includes('mall'))}
          onClose={() => setBagOpen(false)} />
      )}
    </section>
  );
}
