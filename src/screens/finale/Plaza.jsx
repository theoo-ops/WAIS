/* Brightville festival plaza at golden hour (Finale-12 and Finale-13) on the 960 x 540 stage: low rayed sun at
   x 8% / y 30%, a pale skyline of the neighborhood at y 40–62%, banderitas across the top, balloons on poles at the
   edges, string lights in the middle distance, stone plaza floor from 78%. variant 'stats' adds trees and flower beds
   at the edges; 'cert' adds the stage platform, flower arch and the "Brightville Graduates" ribbon. */

const P = { coral: '#F28B6D', mustard: '#F5C04A', teal: '#4FB3A7', cream: '#FFF1D0', green: '#7CBF6A' };
const PALE = { coral: '#F7C3B2', mustard: '#F9DE9C', teal: '#A6D8D1', cream: '#FFF6E2', green: '#BEDFB3' };
const HORIZON = 335;

const SKYLINE = [
  [0, 70, 252, 'coral', 'roof'], [70, 90, 270, 'mustard', 'awning'], [160, 60, 262, 'teal'], [220, 80, 246, 'cream', 'chimney'],
  [300, 70, 266, 'green'], [370, 90, 240, 'teal', 'roof'], [460, 70, 258, 'coral'], [530, 90, 250, 'green', 'awning'],
  [620, 70, 268, 'mustard'], [690, 80, 244, 'cream', 'roof'], [770, 90, 260, 'coral', 'awning'], [860, 100, 250, 'teal'],
];

function quad(a, c, b, t) {
  return [(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t ** 2 * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t ** 2 * b[1]];
}

function Banderitas({ a, c, b, n = 9 }) {
  return (
    <g>
      <path d={`M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke="#8C7A66" strokeWidth="1.2" />
      {Array.from({ length: n }, (_, i) => {
        const [x, y] = quad(a, c, b, (i + 0.5) / n);
        return <path key={i} d={`M${x - 8} ${y} L${x + 8} ${y} L${x} ${y + 15} Z`} fill={[P.mustard, P.coral, P.teal, P.cream][i % 4]} />;
      })}
    </g>
  );
}

function BalloonPole({ x }) {
  return (
    <g>
      <rect x={x - 2} y="150" width="4" height={421 - 150} fill="#8C7A66" />
      {[[-14, 128, P.coral], [0, 116, P.teal], [14, 130, P.mustard]].map(([dx, y, c]) => (
        <g key={dx}>
          <path d={`M${x} 152 Q${x + dx / 2} ${y + 30} ${x + dx} ${y + 13}`} fill="none" stroke="#8C7A66" strokeWidth=".8" />
          <ellipse cx={x + dx} cy={y} rx="10" ry="13" fill={c} />
          <ellipse cx={x + dx - 3} cy={y - 4} rx="2.5" ry="4" fill="#fff" opacity=".5" />
        </g>
      ))}
    </g>
  );
}

function Tree({ x }) {
  return (
    <g>
      <rect x={x - 5} y="330" width="10" height="92" fill="#A56B3F" />
      <circle cx={x - 18} cy="318" r="24" fill="#5FA250" />
      <circle cx={x + 18} cy="316" r="24" fill="#5FA250" />
      <circle cx={x} cy="292" r="28" fill={P.green} />
    </g>
  );
}

function FlowerBed({ x, w }) {
  return (
    <g>
      <rect x={x} y="470" width={w} height="26" rx="6" fill="#B77E52" />
      {Array.from({ length: Math.floor(w / 14) }, (_, i) => (
        <g key={i}>
          <circle cx={x + 8 + i * 14} cy="468" r="6" fill={P.green} />
          <circle cx={x + 8 + i * 14} cy="462" r="3.5" fill={[P.coral, P.mustard, '#fff'][i % 3]} />
        </g>
      ))}
    </g>
  );
}

const CONFETTI = [
  [60, 100, 0], [120, 140, 30], [200, 96, -20], [150, 210, 50], [40, 250, -40], [230, 180, 15], [96, 300, 70],
  [780, 110, -30], [850, 90, 20], [920, 150, -60], [800, 200, 40], [880, 260, -15], [760, 290, 60], [930, 300, 10],
];

export default function Plaza({ variant = 'stats' }) {
  const lights = Array.from({ length: 30 }, (_, i) => quad([0, 236], [480, 300], [960, 236], i / 29));
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="plaza-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8ED1F0" /><stop offset=".55" stopColor="#FFE9B8" /><stop offset="1" stopColor="#FFD3A0" />
        </linearGradient>
      </defs>
      <rect width="960" height={HORIZON} fill="url(#plaza-sky)" />
      {/* low setting sun, partly behind the rooftops */}
      <circle cx="77" cy="162" r="46" fill="#FFF3B0" opacity=".7" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1="77" y1="120" x2="77" y2="106" stroke="#FFC94A" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 30} 77 162)`} />
      ))}
      <circle cx="77" cy="162" r="32" fill="#FFD54F" />
      {/* pale skyline of the neighborhood */}
      {SKYLINE.map(([x, w, top, c, extra]) => (
        <g key={x}>
          {extra === 'roof' && <path d={`M${x - 4} ${top} L${x + w / 2} ${top - 22} L${x + w + 4} ${top} Z`} fill="#E9B7A6" />}
          {extra === 'chimney' && <rect x={x + w - 22} y={top - 18} width="10" height="18" fill="#E9B7A6" />}
          <rect x={x} y={top} width={w} height={HORIZON - top} fill={PALE[c]} />
          {extra === 'awning' && <rect x={x + 6} y={top + 16} width={w - 12} height="8" fill="#FFFFFF" opacity=".7" />}
          {[0, 1].map((k) => <rect key={k} x={x + 12 + k * (w / 2)} y={top + 30} width={w / 4} height="16" fill="#FFFFFF" opacity=".55" />)}
        </g>
      ))}
      {/* plaza: pale stone band, then tiled floor from 78% */}
      <rect y={HORIZON} width="960" height={421 - HORIZON} fill="#F1E3C8" />
      <rect y="421" width="960" height="119" fill="#EAD7B5" />
      {[451, 481, 511].map((y) => <line key={y} x1="0" y1={y} x2="960" y2={y} stroke="#D4BC93" strokeWidth="1.5" />)}
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 17 }, (_, c) => {
        const x = (r % 2 ? 30 : 0) + c * 60;
        return <line key={`${r}-${c}`} x1={x} y1={421 + r * 30} x2={x} y2={451 + r * 30} stroke="#D4BC93" strokeWidth="1.5" />;
      }))}
      <line x1="0" y1="421" x2="960" y2="421" stroke="#D4BC93" strokeWidth="2" />

      {/* warm string lights across the middle distance */}
      <path d="M0 236 Q480 300 960 236" fill="none" stroke="#8C7A66" strokeWidth="1" />
      {lights.map(([x, y], i) => <circle key={i} cx={x} cy={y + 3} r="3" fill="#FFE08A" />)}

      {/* banderitas across the top */}
      <Banderitas a={[0, 24]} c={[240, 64]} b={[480, 24]} />
      <Banderitas a={[480, 24]} c={[720, 64]} b={[960, 24]} />
      <BalloonPole x={22} />
      <BalloonPole x={938} />
      {CONFETTI.map(([x, y, a], i) => <rect key={i} x={x} y={y} width="7" height="11" rx="1.5" fill={[P.coral, P.teal, P.mustard, '#fff'][i % 4]} transform={`rotate(${a} ${x + 3.5} ${y + 5.5})`} />)}

      {variant === 'stats' && (
        <>
          <Tree x={46} />
          <Tree x={914} />
          <FlowerBed x={2} w={74} />
          <FlowerBed x={884} w={74} />
        </>
      )}

      {variant === 'cert' && (
        <>
          {/* flower arch framing the certificate */}
          <path d="M211 140 Q480 50 749 140" fill="none" stroke="#5FA250" strokeWidth="9" strokeLinecap="round" />
          {[192, 730].map((x) => (
            <g key={x}>
              <rect x={x + 15} y="120" width="8" height="300" fill="#5FA250" />
              {Array.from({ length: 11 }, (_, k) => (
                <g key={k}>
                  <circle cx={x + 19 + (k % 2 ? 9 : -9)} cy={130 + k * 27} r="9" fill={k % 3 ? P.green : '#5FA250'} />
                  <circle cx={x + 19 + (k % 2 ? -8 : 8)} cy={140 + k * 27} r="4.5" fill={k % 2 ? P.coral : P.cream} />
                </g>
              ))}
            </g>
          ))}
          {/* low wooden stage platform behind the certificate */}
          <rect x="211" y="410" width="538" height="33" fill="#A56B3F" />
          <rect x="211" y="410" width="538" height="6" fill="#B97D4E" />
          {[288, 365, 442, 519, 596, 673].map((x) => <line key={x} x1={x} y1="416" x2={x} y2="443" stroke="#87542E" strokeWidth="1.5" />)}
          {/* "Brightville Graduates" ribbon */}
          <path d="M318 22 L332 32 L318 42 H342 V22 Z M642 22 L628 32 L642 42 H618 V22 Z" fill="#E3D1A8" />
          <rect x="336" y="16" width="288" height="33" rx="4" fill={P.cream} stroke="#E3D1A8" strokeWidth="1.5" />
          <text x="480" y="39" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="19" fill="#5A3A24">Brightville Graduates</text>
        </>
      )}
    </svg>
  );
}
