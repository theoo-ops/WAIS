const SKIN = '#F6C9A4';
const HAIR = '#3A2A22';
const TOP = '#F9B84A';
const PACK = '#F28C38';
const STRAP = '#E07A2E';
const INK = '#1F2A44';

/** Flat cartoon student with an orange backpack, holding a smartphone. kind: 'boy' | 'girl' */
export function Avatar({ kind, className = 'h-[132px]' }) {
  const girl = kind === 'girl';
  return (
    <svg viewBox="0 0 120 160" className={`w-auto ${className}`} role="img" aria-label={girl ? 'Girl with a ponytail and a teal skirt' : 'Boy with short hair and navy trousers'}>
      <ellipse cx="60" cy="153" rx="30" ry="4.5" fill={INK} opacity=".12" />
      {/* backpack */}
      <rect x="29" y="64" width="62" height="53" rx="13" fill={PACK} />
      <rect x="25" y="86" width="10" height="22" rx="5" fill={STRAP} />
      {/* legs */}
      {girl ? (
        <>
          <rect x="47" y="116" width="10" height="30" rx="5" fill={SKIN} />
          <rect x="63" y="116" width="10" height="30" rx="5" fill={SKIN} />
          <ellipse cx="51" cy="148" rx="9.5" ry="5" fill={INK} />
          <ellipse cx="69" cy="148" rx="9.5" ry="5" fill={INK} />
        </>
      ) : (
        <>
          <rect x="45" y="110" width="13" height="36" rx="5" fill="#2F3B63" />
          <rect x="62" y="110" width="13" height="36" rx="5" fill="#2F3B63" />
          <rect x="41" y="106" width="38" height="14" rx="5" fill="#2F3B63" />
          <ellipse cx="50" cy="148" rx="10" ry="5" fill={INK} />
          <ellipse cx="70" cy="148" rx="10" ry="5" fill={INK} />
        </>
      )}
      {/* left arm */}
      <rect x="31" y="70" width="11" height="34" rx="5.5" fill={TOP} />
      <circle cx="36.5" cy="106" r="5.5" fill={SKIN} />
      {/* skirt + top */}
      {girl && <path d="M41 102 H79 L87 124 Q60 130 33 124 Z" fill="#5CBFAE" />}
      <rect x="38" y="64" width="44" height={girl ? 44 : 50} rx="15" fill={TOP} />
      <rect x="44" y="66" width="5" height="30" rx="2.5" fill={STRAP} />
      <rect x="71" y="66" width="5" height="30" rx="2.5" fill={STRAP} />
      {/* right arm holding the phone */}
      <path d="M80 73 L88 92 L76 98" fill="none" stroke={TOP} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="66" y="82" width="13" height="20" rx="3" fill={INK} />
      <rect x="68" y="84.5" width="9" height="14" rx="1.5" fill={girl ? '#F06575' : '#5CBFAE'} />
      <circle cx="75" cy="99" r="5.5" fill={SKIN} />
      {/* ponytail sits behind the head */}
      {girl && <path d="M78 24 C94 22 100 38 94 54 C92 46 86 40 80 38 Z" fill={HAIR} />}
      {/* neck, ears, head */}
      <rect x="54" y="56" width="12" height="11" rx="3" fill="#E9B48D" />
      <circle cx="38" cy="42.5" r="5" fill={SKIN} />
      <circle cx="82" cy="42.5" r="5" fill={SKIN} />
      <circle cx="60" cy="40" r="22" fill={SKIN} />
      <path
        d={girl
          ? 'M37 44 C34 21 49 14 61 15 C76 16 85 26 83 41 C80 33 73 27 63 27 C55 29 47 31 41 46 Z'
          : 'M38 39 C37 20 50 14 61 15 C75 16 84 25 82 39 C79 32 74 28 67 27 C64 31 57 31 54 28 C48 30 42 33 38 39 Z'}
        fill={HAIR}
      />
      {girl && <circle cx="82" cy="25" r="4.2" fill="#F06575" />}
      {/* face */}
      <circle cx="52" cy="43" r="2.6" fill={INK} />
      <circle cx="68" cy="43" r="2.6" fill={INK} />
      <circle cx="46.5" cy="50" r="3.6" fill="#F29A8A" opacity=".55" />
      <circle cx="73.5" cy="50" r="3.6" fill="#F29A8A" opacity=".55" />
      <path d="M53 51 Q60 57.5 67 51" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Ate Bea, the neighbor and guide: high bun, green sleeveless dress, orange belt. Waist-up; the
    lower edge is meant to sit behind the dialogue box. */
export function AteBea({ className = 'h-[300px]' }) {
  const skin = '#F6D5BB';
  const hair = '#1B1B22';
  return (
    <svg viewBox="0 0 200 300" className={`w-auto ${className}`} role="img" aria-label="Ate Bea, your neighbor">
      {/* bun + clip (behind head) */}
      <circle cx="100" cy="40" r="22" fill={hair} />
      <circle cx="117" cy="27" r="5.5" fill="#E8A857" />
      {/* arms */}
      <rect x="31" y="178" width="22" height="104" rx="11" fill={skin} />
      <rect x="147" y="178" width="22" height="104" rx="11" fill={skin} />
      {/* dress */}
      <path d="M58 174 Q100 160 142 174 L154 300 L46 300 Z" fill="#55906A" />
      <path d="M85 166 L100 194 L115 166 Z" fill={skin} />
      <rect x="50" y="240" width="100" height="13" rx="3" fill="#D49A58" />
      {/* puffy sleeves */}
      <circle cx="50" cy="180" r="23" fill="#F7EBD8" />
      <circle cx="150" cy="180" r="23" fill="#F7EBD8" />
      {/* neck + head */}
      <rect x="89" y="146" width="22" height="30" rx="6" fill="#EBC0A0" />
      <circle cx="100" cy="106" r="50" fill={skin} />
      <path d="M50 104 C46 66 72 54 100 54 C130 54 156 66 150 104 C142 86 124 76 106 78 C102 86 90 90 80 86 C68 90 56 96 50 104 Z" fill={hair} />
      {/* face */}
      <circle cx="82" cy="112" r="4.2" fill="#1F2A44" />
      <circle cx="118" cy="112" r="4.2" fill="#1F2A44" />
      <circle cx="70" cy="126" r="9" fill="#EBB0B0" opacity=".75" />
      <circle cx="130" cy="126" r="9" fill="#EBB0B0" opacity=".75" />
      <path d="M90 130 Q100 139 110 130" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* Kuya Jun crops (viewBox 0 0 440 790): full figure, waist-up (always includes neck + collar), round avatar. */
const KUYA_VIEW = { full: '0 0 440 790', waist: '0 0 440 560', avatar: '28 50 380 380' };

/**
 * Kuya Jun, the Internet Cafe owner, drawn from the character reference: blue tunic with puffy sleeves,
 * white shield badge, headphones, round glasses, magnifying glass with a red "!" in the lens.
 * The body sits 36px lower than the head so a clear neck shows between chin and collar.
 * crop: 'full' | 'waist' | 'avatar'. happy: open grin.
 */
export function KuyaJun({ className = 'h-[395px]', crop = 'full', happy = false }) {
  const skin = '#F0BD94';
  const skinLine = '#E0A074';
  const shirt = '#3F7FC1';
  const ink = '#1E1E1E';
  return (
    <svg viewBox={KUYA_VIEW[crop]} className={`w-auto ${className}`} role="img" aria-label="Kuya Jun, the Internet Cafe owner">
      {/* everything below the head, lowered 36px */}
      <g transform="translate(0 36)">
        {/* legs and shoes */}
        <rect x="160" y="566" width="46" height="144" rx="14" fill="#3D4357" />
        <rect x="232" y="566" width="46" height="144" rx="14" fill="#3D4357" />
        <ellipse cx="180" cy="722" rx="42" ry="20" fill="#111" />
        <ellipse cx="260" cy="722" rx="42" ry="20" fill="#111" />
        {/* arms (start under the sleeves) */}
        <path d="M106 356 L80 462" stroke={skinLine} strokeWidth="42" strokeLinecap="round" />
        <path d="M106 356 L80 462" stroke={skin} strokeWidth="36" strokeLinecap="round" />
        <path d="M332 356 L360 424" stroke={skinLine} strokeWidth="42" strokeLinecap="round" />
        <path d="M332 356 L360 424" stroke={skin} strokeWidth="36" strokeLinecap="round" />
        {/* tunic with a U-shaped neckline scoop (x 178–258, 20px deep) and puffy sleeves */}
        <path d="M112 318 H178 Q218 358 258 318 H326 L340 586 H98 Z" fill={shirt} />
        <ellipse cx="122" cy="340" rx="38" ry="32" fill={shirt} />
        <ellipse cx="316" cy="340" rx="38" ry="32" fill={shirt} />
        {/* magnifying glass with the red "!" */}
        <line x1="364" y1="420" x2="384" y2="352" stroke="#6B4423" strokeWidth="11" strokeLinecap="round" />
        <circle cx="392" cy="300" r="46" fill="#D6E8F5" stroke="#4A4A4F" strokeWidth="10" />
        <text x="392" y="321" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="58" fill="#D93B4A" className="motion-safe:animate-pulse">!</text>
        {/* hands */}
        <circle cx="78" cy="468" r="27" fill={skin} stroke={skinLine} strokeWidth="3" />
        <circle cx="362" cy="428" r="27" fill={skin} stroke={skinLine} strokeWidth="3" />
        {/* shield badge */}
        <g transform="translate(218 450)">
          <path d="M0 -54 L44 -38 V2 C44 30 24 48 0 58 C-24 48 -44 30 -44 2 V-38Z" fill="#fff" />
          <path d="M-22 4 l15 16 l30 -32" fill="none" stroke={shirt} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>

      {/* neck: visible ~45px between chin (y≈315) and collar */}
      <path d="M188 296 H248 V350 Q248 372 218 372 Q188 372 188 350 Z" fill={skin} />
      <path d="M188 312 Q218 338 248 312 V328 Q218 354 188 328 Z" fill={skinLine} opacity=".4" />
      {/* collar rim over the bottom of the neck */}
      <path d="M178 354 Q218 394 258 354" fill="none" stroke="#3A6EA5" strokeWidth="6" strokeLinecap="round" />

      {/* head */}
      <ellipse cx="218" cy="195" rx="120" ry="120" fill={skin} stroke={skinLine} strokeWidth="4" />
      {/* hair with a zigzag fringe */}
      <path d="M102 176 C96 112 146 80 218 80 C292 80 342 112 334 176 L310 142 L290 176 L266 128 L244 172 L220 120 L198 170 L176 126 L154 176 L130 140 Z" fill="#1B1B1B" />
      {/* headphones */}
      <path d="M96 214 C88 50 348 50 340 214" fill="none" stroke="#45454C" strokeWidth="16" strokeLinecap="round" />
      <rect x="72" y="172" width="44" height="76" rx="20" fill="#2E2E33" />
      <ellipse cx="94" cy="210" rx="12" ry="24" fill="#4A82C4" />
      <rect x="320" y="172" width="44" height="76" rx="20" fill="#2E2E33" />
      <ellipse cx="342" cy="210" rx="12" ry="24" fill="#4A82C4" />
      {/* glasses and face */}
      <circle cx="178" cy="214" r="30" fill="#fff" fillOpacity=".25" stroke={ink} strokeWidth="8" />
      <circle cx="258" cy="214" r="30" fill="#fff" fillOpacity=".25" stroke={ink} strokeWidth="8" />
      <path d="M208 212 Q218 204 228 212" fill="none" stroke={ink} strokeWidth="6" />
      <circle cx="180" cy="216" r="9" fill="#111" />
      <circle cx="258" cy="216" r="9" fill="#111" />
      <ellipse cx="146" cy="262" rx="20" ry="16" fill="#F2A0A6" />
      <ellipse cx="290" cy="262" rx="20" ry="16" fill="#F2A0A6" />
      {happy
        ? <path d="M188 262 Q218 304 248 262 Z" fill={ink} />
        : <path d="M190 264 Q218 290 246 264" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" />}
    </svg>
  );
}

/**
 * Aling Nena, the shopkeeper (300 x 500 viewBox, flat chibi proportions): black hair cap with side puffs,
 * yellow earrings and shoulder caps, red A-line apron with a sprout pocket, blue skirt, and a SALE sign.
 * The sign waves ±3° (class `nena-sign`, disabled under reduced motion). No neck, as in the reference.
 */
export function AlingNena({ className = 'h-[120px]', ...placement }) {
  const skin = '#F0BA94';
  const line = '#E0A074';
  return (
    <svg viewBox="0 0 300 500" className={placement.width ? undefined : `w-auto ${className}`} role="img" aria-label="Aling Nena, the shopkeeper" {...placement}>
      {/* hair puffs (behind the head) */}
      <circle cx="30" cy="160" r="20" fill="#111" />
      <circle cx="196" cy="160" r="20" fill="#111" />
      {/* legs + shoes */}
      <rect x="80" y="424" width="22" height="44" rx="9" fill={skin} stroke={line} strokeWidth="3" />
      <rect x="118" y="424" width="22" height="44" rx="9" fill={skin} stroke={line} strokeWidth="3" />
      <ellipse cx="86" cy="474" rx="23" ry="11" fill="#111" transform="rotate(-8 86 474)" />
      <ellipse cx="134" cy="474" rx="23" ry="11" fill="#111" transform="rotate(8 134 474)" />
      {/* left arm hanging, right arm bent up */}
      <path d="M48 262 L32 322" stroke={line} strokeWidth="26" strokeLinecap="round" />
      <path d="M48 262 L32 322" stroke={skin} strokeWidth="20" strokeLinecap="round" />
      <circle cx="31" cy="326" r="16" fill={skin} stroke={line} strokeWidth="3" />
      <path d="M172 262 L196 306" stroke={line} strokeWidth="26" strokeLinecap="round" />
      <path d="M172 262 L196 306" stroke={skin} strokeWidth="20" strokeLinecap="round" />
      {/* shirt + puffy yellow shoulder caps */}
      <rect x="58" y="230" width="104" height="70" rx="18" fill="#E8C25A" />
      <ellipse cx="52" cy="252" rx="24" ry="21" fill="#E8C25A" />
      <ellipse cx="168" cy="252" rx="24" ry="21" fill="#E8C25A" />
      {/* skirt strip under the apron hem */}
      <path d="M46 396 H174 L178 430 H42 Z" fill="#3E5A8C" />
      {/* red A-line apron with straps and a sprout pocket */}
      <path d="M74 236 H146 L150 266 L180 404 Q110 416 40 404 L70 266 Z" fill="#D45A4E" />
      <line x1="78" y1="238" x2="64" y2="226" stroke="#D45A4E" strokeWidth="7" strokeLinecap="round" />
      <line x1="142" y1="238" x2="156" y2="226" stroke="#D45A4E" strokeWidth="7" strokeLinecap="round" />
      {[96, 110, 124].map((x, i) => <line key={x} x1={x} y1="350" x2={x} y2={i === 1 ? 330 : 335} stroke="#8CC88A" strokeWidth="5" strokeLinecap="round" />)}
      <rect x="82" y="348" width="56" height="36" rx="9" fill="#BF4A40" />
      {/* SALE sign on a pole held in her right fist (decorative) */}
      <g className="nena-sign" aria-hidden>
        <rect x="200" y="226" width="7" height="104" rx="3" fill="#7A4A2A" />
        <g transform="rotate(-8 204 232)">
          <rect x="169" y="212" width="70" height="40" rx="8" fill="#C93B3B" />
          <rect x="173" y="216" width="62" height="32" rx="6" fill="none" stroke="#fff" strokeWidth="2" />
          <text x="204" y="240" textAnchor="middle" fontFamily='"Baloo 2", "Arial Black", sans-serif' fontWeight="800" fontSize="22" fill="#fff">SALE</text>
        </g>
      </g>
      <circle cx="203" cy="304" r="16" fill={skin} stroke={line} strokeWidth="3" />
      {/* head, hair cap with highlight, earrings, face */}
      <ellipse cx="113" cy="165" rx="76" ry="72" fill={skin} stroke={line} strokeWidth="3" />
      <path d="M37 165 Q37 88 113 88 Q189 88 189 165 Q165 122 113 122 Q61 122 37 165 Z" fill="#111" />
      <path d="M72 110 Q113 98 154 110" fill="none" stroke="#C9CCD2" strokeWidth="3" strokeLinecap="round" />
      <circle cx="30" cy="187" r="5" fill="#E8C25A" />
      <circle cx="196" cy="187" r="5" fill="#E8C25A" />
      <circle cx="88" cy="172" r="6" fill="#111" />
      <circle cx="132" cy="172" r="6" fill="#111" />
      <circle cx="66" cy="194" r="12" fill="#EE9CA8" />
      <circle cx="154" cy="194" r="12" fill="#EE9CA8" />
      <path d="M82 194 Q110 222 138 194" fill="none" stroke="#111" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
