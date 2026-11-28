import { useCallback } from 'react';
import { CHAPTER_TITLE, KITCHEN_LINE } from '../../data/chapter1.js';
import { AteBea } from '../../components/Characters.jsx';
import { Banner, Dialogue, NextButton, useAdvanceKeys, useTypewriter } from '../../components/vn.jsx';

const INK = '#1F2A44';

function KitchenArt() {
  return (
    <svg viewBox="0 0 960 540" className="absolute inset-0 h-full w-full" aria-hidden>
      <rect width="960" height="420" fill="#F5ECD5" />
      <rect y="412" width="960" height="10" fill="#E6D7B4" />
      <rect y="420" width="960" height="120" fill="#EADFC4" />
      {[440, 462, 484, 506, 528].map((y) => <line key={y} x1="0" y1={y} x2="960" y2={y} stroke="#D8C9A6" strokeWidth="2" />)}

      {/* window */}
      <rect x="345" y="72" width="146" height="104" fill="#A9D8F0" stroke="#fff" strokeWidth="7" />
      <g transform="translate(418 122)">
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1="0" y1="-18" x2="0" y2="-23" stroke="#FFC94A" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
        <circle r="13" fill="#FFC94A" />
      </g>

      {/* fridge body with empty shelves */}
      <rect x="586" y="84" width="252" height="336" rx="12" fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x="602" y="100" width="220" height="304" rx="6" fill="#FFF6E0" />
      {[160, 222, 284, 346].map((y) => <rect key={y} x="602" y={y} width="220" height="6" fill="#E8D7B9" />)}
      <rect x="602" y="100" width="220" height="10" fill="#fff" opacity=".7" />
      {/* open door */}
      <polygon points="586,84 520,104 520,412 586,420" fill="#D5DCE6" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <rect x="534" y="210" width="9" height="62" rx="4.5" fill={INK} />
    </svg>
  );
}

/** 1-1: Ate Bea finds the fridge empty and sends you shopping. */
export default function Kitchen({ onDone }) {
  const typer = useTypewriter(KITCHEN_LINE);
  const next = useCallback(() => (typer.done ? onDone() : typer.skip()), [typer, onDone]);
  useAdvanceKeys(next);
  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Chapter 1, kitchen">
      <KitchenArt />
      <div className="absolute left-[170px] top-[96px] motion-safe:animate-idle"><AteBea className="h-[290px]" /></div>
      <Banner>{CHAPTER_TITLE}</Banner>
      <Dialogue speaker="Ate Bea" text={KITCHEN_LINE} typer={typer} />
      <NextButton onClick={next} />
    </section>
  );
}
