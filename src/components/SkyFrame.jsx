/** Sky scene frame for gameplay screens: gradient, sun (x≈62%), two clouds, slate road along the bottom 16%.
    sun / clouds: pass false to leave them out. */
export function SkyFrame({ roadTop = 454, sun = true, clouds = true }) {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sky-frame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FD0EE" /><stop offset="1" stopColor="#CBE9F6" />
        </linearGradient>
      </defs>
      <rect width="960" height="540" fill="url(#sky-frame)" />
      {sun && <g transform="translate(600 30)">
        <circle r="26" fill="#FFE08A" className="origin-center [transform-box:fill-box] motion-safe:animate-halo" />
        {Array.from({ length: 10 }, (_, i) => <line key={i} x1="0" y1="-24" x2="0" y2="-30" stroke="#FFC94A" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i * 36})`} />)}
        <circle r="18" fill="#FFC94A" />
      </g>}
      {clouds && <g fill="#fff">
        <circle cx="352" cy="34" r="12" /><circle cx="368" cy="28" r="15" /><circle cx="386" cy="34" r="11" />
        <circle cx="726" cy="34" r="12" /><circle cx="742" cy="28" r="15" /><circle cx="760" cy="34" r="11" />
      </g>}
      <rect y={roadTop} width="960" height={540 - roadTop} fill="#4B5069" />
      <line x1="0" y1={(roadTop + 540) / 2 + 4} x2="960" y2={(roadTop + 540) / 2 + 4} stroke="#fff" strokeWidth="5" strokeDasharray="35 33" strokeLinecap="round" opacity=".9" />
    </svg>
  );
}

function Cloud({ x, y, s = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
      <circle cx="22" cy="26" r="14" /><circle cx="42" cy="18" r="18" /><circle cx="64" cy="24" r="15" />
      <rect x="8" y="24" width="72" height="16" rx="8" />
    </g>
  );
}

function EdgeBuilding({ x, y, w, color, roof, cols = 2, bottom }) {
  const rows = Math.floor((bottom - y - 30) / 34);
  const cell = 18;
  const gap = (w - cols * cell) / (cols + 1);
  return (
    <g>
      <rect x={x} y={y} width={w} height={bottom - y} fill={color} />
      <rect x={x} y={y} width={w} height="10" fill={roof} />
      {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (
        <rect key={`${r}-${c}`} x={x + gap + c * (cell + gap)} y={y + 24 + r * 34} width={cell} height="20" rx="3" fill="#fff" opacity=".85" />
      )))}
    </g>
  );
}

/**
 * Sky with buildings cropped at both edges, used behind briefing and results cards.
 * variant 'howto': small sun top-right, lavender building right. 'result': big sun top-left, salmon building right.
 * plain: leave out the sun and clouds.
 */
export function EdgeScene({ variant = 'howto', plain = false, children }) {
  const result = variant === 'result';
  const roadTop = result ? 490 : 480;
  return (
    <div className="absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`edge-sky-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8FD0EE" /><stop offset="1" stopColor="#CBE9F6" />
          </linearGradient>
        </defs>
        <rect width="960" height="540" fill={`url(#edge-sky-${variant})`} />
        {plain ? null : result ? (
          <g transform="translate(76 70)">
            {Array.from({ length: 12 }, (_, i) => <circle key={i} cx="0" cy="-62" r="7" fill="#FFC94A" transform={`rotate(${i * 30})`} />)}
            <circle r="48" fill="#FFC94A" />
            <circle r="34" fill="#FFD866" />
          </g>
        ) : (
          <g transform="translate(882 34)">
            {Array.from({ length: 10 }, (_, i) => <line key={i} x1="0" y1="-26" x2="0" y2="-34" stroke="#FFC94A" strokeWidth="5" strokeLinecap="round" transform={`rotate(${i * 36})`} />)}
            <circle r="20" fill="#FFC94A" />
          </g>
        )}
        {plain ? null : result ? <Cloud x={800} y={12} s={1.15} /> : (<><Cloud x={-24} y={222} /><Cloud x={380} y={0} s={1.05} /></>)}
        {result ? (
          <>
            <EdgeBuilding x={-6} y={278} w={118} color="#F3CFA8" roof="#DDB48A" bottom={roadTop} />
            <EdgeBuilding x={845} y={214} w={130} color="#F2A29A" roof="#D98A82" bottom={roadTop} />
          </>
        ) : (
          <>
            <EdgeBuilding x={-6} y={280} w={64} color="#F3CFA8" roof="#DDB48A" bottom={roadTop} />
            <EdgeBuilding x={904} y={270} w={64} color="#B9A8DD" roof="#9C88C9" bottom={roadTop} />
          </>
        )}
        <rect y={roadTop} width="960" height={540 - roadTop} fill="#4B5069" />
        <line x1="0" y1={(roadTop + 540) / 2} x2="960" y2={(roadTop + 540) / 2} stroke="#fff" strokeWidth="5" strokeDasharray="35 33" strokeLinecap="round" />
      </svg>
      {children}
    </div>
  );
}
