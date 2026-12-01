const SKIN = '#F6C9A4';
const HAIR = '#3A2A22';
const TOP = '#F9B84A';
const PACK = '#F28C38';
const STRAP = '#E07A2E';
const INK = '#1F2A44';

/* Player faces: only the brows and mouth change with the mood. */
const AVATAR_MOUTH = {
  smile: <path d="M53 51 Q60 57.5 67 51" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
  sad: <path d="M54 54.5 Q60 49.5 66 54.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
  surprised: <ellipse cx="60" cy="53" rx="3" ry="3.8" fill={INK} />,
  worried: <path d="M54 53 Q57 50.8 60 53 Q63 55.2 66 53" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
  serious: <path d="M55.5 53 H64.5" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
  confused: <path d="M55 53.5 Q58 51.8 61 53.5 Q63 54.6 65.5 52.6" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
  excited: <path d="M52.5 50.5 Q60 61 67.5 50.5 Q60 52.5 52.5 50.5 Z" fill={INK} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />,
};
const AVATAR_BROWS = {
  sad: ['M48.5 38 L55 35.8', 'M65 35.8 L71.5 38'],
  worried: ['M48.5 37.5 L55 35.5', 'M65 35.5 L71.5 37.5'],
  surprised: ['M48.5 35.5 Q52 33.5 55.5 35.5', 'M64.5 35.5 Q68 33.5 71.5 35.5'],
  serious: ['M48.5 36 L55 37.6', 'M65 37.6 L71.5 36'],
  confused: ['M48.5 37 L55 37', 'M64.5 35 Q68 32.6 71.5 34.6'],
  excited: ['M48.5 35.5 Q52 33.5 55.5 35.5', 'M64.5 35.5 Q68 33.5 71.5 35.5'],
};

/** Flat cartoon student with an orange backpack, holding a smartphone. kind: 'boy' | 'girl'.
    mood: 'smile' | 'excited' | 'sad' | 'surprised' | 'worried' | 'serious' | 'confused' (brows + mouth only). crop 'waist' shows head to waist only. */
export function Avatar({ kind, className = 'h-[132px]', mood = 'smile', crop = 'full' }) {
  const girl = kind === 'girl';
  return (
    <svg viewBox={crop === 'waist' ? '0 0 120 110' : '0 0 120 160'} className={`w-auto ${className}`} role="img" aria-label={girl ? 'Girl with a ponytail and a teal skirt' : 'Boy with short hair and navy trousers'}>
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
      {AVATAR_BROWS[mood]?.map((d) => <path key={d} d={d} fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />)}
      {AVATAR_MOUTH[mood] || AVATAR_MOUTH.smile}
    </svg>
  );
}

/* Ate Bea's face: blush, hair and bun never change; the brows and mouth follow the mood, and 'happy'
   also turns the dot eyes into smiling arcs. */
const BEA_MOUTH = {
  smile: <path d="M90 130 Q100 139 110 130" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />,
  happy: <path d="M87 128 Q100 146 113 128 Q100 133 87 128 Z" fill="#1F2A44" stroke="#1F2A44" strokeWidth="2" strokeLinejoin="round" />,
  worried: <path d="M91 135 Q100 128 109 135" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />,
  surprised: <ellipse cx="100" cy="133" rx="5" ry="6.5" fill="#1F2A44" />,
  serious: <path d="M92 132 H108" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />,
};
const BEA_BROWS = {
  serious: ['M73 98 L89 100', 'M111 100 L127 98'],
  worried: ['M73 100 L89 95', 'M111 95 L127 100'],
  surprised: ['M73 96 Q81 91 89 95', 'M111 95 Q119 91 127 96'],
};

/** Ate Bea, the neighbor and guide: high bun, green sleeveless dress, orange belt.
    Waist-up by default (the lower edge sits behind the dialogue box). `full` continues the dress as a
    knee-length A-line with legs, shoes and a floor shadow (viewBox 200 x 400, feet at y ≈ 388).
    mood: 'smile' | 'happy' | 'worried' | 'surprised' | 'serious'.
    pose (full only): 'stand' | 'placard' (right hand holds up a "GOOD JOB!" card; viewBox widens to 310) |
    'present' (relaxed: head tilted 3°, hips 2°, pointing toward the viewer's right, gentle sway; width 285).
    'wave' (any crop): the right arm is raised beside her head, waving (class `bea-wave`); the left hand rests at her waist.
    'clasp' (any crop): both forearms come forward and the hands meet at the belt. */
export function AteBea({ className = 'h-[300px]', full = false, mood = 'smile', pose = 'stand', crop = null }) {
  const skin = '#F6D5BB';
  const hair = '#1B1B22';
  const placard = full && pose === 'placard';
  const present = full && pose === 'present';
  const wave = pose === 'wave';
  const clasp = pose === 'clasp';
  const width = placard ? 310 : present ? 285 : 200;
  const headTilt = present ? 'rotate(3 100 156)' : undefined;
  const arm = { fill: 'none', stroke: skin, strokeWidth: 22, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <svg viewBox={crop === 'head' ? '35 8 130 150' : full ? `0 0 ${width} 400` : '0 0 200 300'} className={`w-auto ${className}`} role="img" aria-label="Ate Bea, your neighbor">
      <g className={present ? 'bea-breathe' : undefined}>
        {full && (
          <>
            {/* floor shadow, legs, shoes pointing slightly outward */}
            <ellipse cx="100" cy="390" rx="54" ry="7" fill="#1F2A44" opacity=".12" />
            <rect x="80" y="320" width="13" height="64" rx="6" fill={skin} />
            <rect x="107" y="320" width="13" height="64" rx="6" fill={skin} />
            <ellipse cx="83" cy="384" rx="15" ry="7" fill="#5B4636" transform="rotate(-10 83 384)" />
            <ellipse cx="117" cy="384" rx="15" ry="7" fill="#5B4636" transform="rotate(10 117 384)" />
          </>
        )}
        {/* bun + clip (behind head) */}
        <g transform={headTilt}>
          <circle cx="100" cy="40" r="22" fill={hair} />
          <circle cx="117" cy="27" r="5.5" fill="#E8A857" />
        </g>
        {/* arms */}
        {present
          ? <path d="M42 190 Q29 236 40 280" {...arm} />
          : !wave && !clasp && <rect x="31" y="178" width="22" height="104" rx="11" fill={skin} />}
        {present && (
          <g>
            {/* bent arm reaching toward the viewer's right, ending in a clear pointing hand */}
            <path d="M158 194 L190 244 L236 224" {...arm} />
            <circle cx="240" cy="222" r="14" fill={skin} />
            <rect x="242" y="210" width="34" height="11" rx="5.5" fill={skin} transform="rotate(-14 242 215)" />
            <ellipse cx="238" cy="209" rx="5" ry="8" fill={skin} transform="rotate(-40 238 209)" />
            <path d="M233 226 Q240 230 248 226" fill="none" stroke="#EBC0A0" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        )}
        {wave && (
          <g className="bea-wave">
            {/* right arm raised beside the head, open hand waving */}
            <path d="M156 190 L178 150 L178 108" {...arm} />
            <g fill={skin} transform="rotate(8 178 100)">
              <rect x="167" y="73" width="6" height="18" rx="3" />
              <rect x="173.5" y="69" width="6" height="21" rx="3" />
              <rect x="180" y="70" width="6" height="20" rx="3" />
              <rect x="186.5" y="75" width="5.5" height="16" rx="2.75" />
              <ellipse cx="179" cy="95" rx="12.5" ry="13" />
              <ellipse cx="165" cy="99" rx="4" ry="8" transform="rotate(-35 165 99)" />
            </g>
          </g>
        )}
        {!placard && !present && !wave && !clasp && <rect x="147" y="178" width="22" height="104" rx="11" fill={skin} />}
        {/* dress (hips tilt 2° in the relaxed pose) */}
        <g transform={present ? 'rotate(2 100 246)' : undefined}>
          <path d={full ? 'M58 174 Q100 160 142 174 L150 253 L164 326 Q100 336 36 326 L50 253 Z' : 'M58 174 Q100 160 142 174 L154 300 L46 300 Z'} fill="#55906A" />
          <path d="M85 166 L100 194 L115 166 Z" fill={skin} />
          <rect x="50" y="240" width="100" height="13" rx="3" fill="#D49A58" />
        </g>
        {/* puffy sleeves (a touch lower when relaxed) */}
        <g transform={present ? 'translate(0 3)' : undefined}>
          <circle cx="50" cy="180" r="23" fill="#F7EBD8" />
          <circle cx="150" cy="180" r="23" fill="#F7EBD8" />
        </g>
        {(wave || clasp) && (
          <g>
            {/* forearms forward in front of the dress, hands meeting at the belt */}
            <path d="M44 194 Q40 222 58 232 L86 236" {...arm} />
            {clasp && <path d="M156 194 Q160 222 142 232 L114 236" {...arm} />}
            <ellipse cx="94" cy="237" rx="12" ry="10.5" fill={skin} />
            {clasp && (
              <>
                <ellipse cx="106" cy="238" rx="12.5" ry="11" fill={skin} />
                <path d="M100 231 Q103 238 100 245 M106 230 Q109 238 106 246" fill="none" stroke="#EBC0A0" strokeWidth="1.6" strokeLinecap="round" />
              </>
            )}
          </g>
        )}
        {placard && (
          <g>
            {/* right arm bent up, holding a playful "GOOD JOB!" card beside her face */}
            <path d="M158 194 L202 242 L232 206" {...arm} />
            <g className="bea-placard">
              <g transform="rotate(-6 238 160)">
                <rect x="176" y="118" width="124" height="76" rx="12" fill="#FDF5E0" stroke="#5CBFAE" strokeWidth="5" />
                <text x="238" y="166" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="23" fill="#1F2A44">GOOD JOB!</text>
                <path d="M292 102 l4.2 8.5 9.4 1.4 -6.8 6.6 1.6 9.3 -8.4 -4.4 -8.4 4.4 1.6 -9.3 -6.8 -6.6 9.4 -1.4z" fill="#F9C846" stroke="#1F2A44" strokeWidth="1.8" strokeLinejoin="round" />
              </g>
            </g>
            <circle cx="232" cy="198" r="13" fill={skin} />
            <g className="bea-sparkle" fill="#F9C846">
              <path d="M172 100 l2.8 7 7 2.8 -7 2.8 -2.8 7 -2.8 -7 -7 -2.8 7 -2.8z" />
              <path d="M296 206 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" />
            </g>
          </g>
        )}
        {/* neck + head */}
        <rect x="89" y="146" width="22" height="30" rx="6" fill="#EBC0A0" />
        <g transform={headTilt}>
          <circle cx="100" cy="106" r="50" fill={skin} />
          <path d="M50 104 C46 66 72 54 100 54 C130 54 156 66 150 104 C142 86 124 76 106 78 C102 86 90 90 80 86 C68 90 56 96 50 104 Z" fill={hair} />
          {/* face */}
          {mood === 'happy' ? (
            <>
              <path d="M77 114 Q82 107 87 114" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
              <path d="M113 114 Q118 107 123 114" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="82" cy="112" r="4.2" fill="#1F2A44" />
              <circle cx="118" cy="112" r="4.2" fill="#1F2A44" />
            </>
          )}
          <circle cx="70" cy="126" r="9" fill="#EBB0B0" opacity=".75" />
          <circle cx="130" cy="126" r="9" fill="#EBB0B0" opacity=".75" />
          {BEA_BROWS[mood]?.map((d) => <path key={d} d={d} fill="none" stroke="#1F2A44" strokeWidth="2.6" strokeLinecap="round" />)}
          {BEA_MOUTH[mood] || BEA_MOUTH.smile}
        </g>
      </g>
    </svg>
  );
}

/* Kuya Jun crops (viewBox 0 0 440 790): full figure, waist-up (always includes neck + collar), round avatar. */
const KUYA_VIEW = { full: '0 0 440 790', waist: '0 0 440 560', avatar: '28 50 380 380' };

/**
 * Kuya Jun, the Internet Cafe owner, drawn from the character reference: blue tunic with puffy sleeves,
 * white shield badge, headphones, round glasses, magnifying glass with a red "!" in the lens.
 * The body sits 36px lower than the head so a clear neck shows between chin and collar.
 * crop: 'full' | 'waist' | 'avatar'. mood: 'smile' | 'happy' (open grin) | 'serious' | 'surprised'.
 * `happy` is kept as a shorthand for mood 'happy'.
 */
const KUYA_MOUTH = {
  smile: <path d="M190 264 Q218 290 246 264" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" />,
  happy: <path d="M188 262 Q218 304 248 262 Z" fill="#1E1E1E" />,
  serious: <path d="M198 272 H238" fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" />,
  surprised: <ellipse cx="218" cy="274" rx="11" ry="14" fill="#1E1E1E" />,
};
const KUYA_BROWS = {
  serious: 'M152 174 L198 181 M238 181 L284 174',
  surprised: 'M154 172 Q178 162 200 171 M236 171 Q258 162 282 172',
};
export function KuyaJun({ className = 'h-[395px]', crop = 'full', happy = false, mood: moodProp = 'smile' }) {
  const mood = happy ? 'happy' : moodProp;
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
      {KUYA_BROWS[mood] && <path d={KUYA_BROWS[mood]} fill="none" stroke="#1B1B1B" strokeWidth="7" strokeLinecap="round" />}
      {KUYA_MOUTH[mood] || KUYA_MOUTH.smile}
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

/**
 * Ms. Carla, the Brightville Bank teller (viewBox 200 x 300, waist-up; her lower edge sits behind the
 * counter): a slightly chubby build with a full, round face, long black hair with a swept fringe and a gold star clip, smiling eyes,
 * maroon blazer with dark lapels over a white collar, gold name badge.
 */
export function MsCarla({ className = 'h-[260px]', mood = 'smile' }) {
  const serious = mood === 'serious';
  const skin = '#F6D5BB';
  const hair = '#1B1B22';
  return (
    <svg viewBox="0 0 200 300" className={`w-auto ${className}`} role="img" aria-label="Ms. Carla, the bank teller">
      {/* long hair: one solid shape behind the head, neck and shoulders (no gaps), ends softly rounded */}
      <path d="M44 108 C42 58 70 42 100 42 C130 42 158 58 156 108 C158 140 162 168 164 190 Q152 202 134 196 L66 196 Q48 202 36 190 C38 168 42 140 44 108 Z" fill={hair} />
      {/* sleeves */}
      <rect x="25" y="182" width="32" height="118" rx="16" fill="#6E1F40" />
      <rect x="143" y="182" width="32" height="118" rx="16" fill="#6E1F40" />
      {/* blazer, collar, lapels, badge */}
      <path d="M47 178 Q100 158 153 178 Q166 236 169 300 H31 Q34 236 47 178 Z" fill="#7A2347" />
      <path d="M84 168 L100 202 L116 168 Z" fill="#fff" />
      <path d="M84 168 L100 202 L88 214 L72 176 Z" fill="#5E1A37" />
      <path d="M116 168 L100 202 L112 214 L128 176 Z" fill="#5E1A37" />
      <rect x="126" y="198" width="15" height="9" rx="2" fill="#E8B04B" />
      {/* fuller neck + a naturally full, round face (soft jawline and chin) */}
      <rect x="85" y="142" width="30" height="30" rx="8" fill="#EBC0A0" />
      <path d="M100 56 C132 56 155 78 155 110 C155 141 132 160 100 160 C68 160 45 141 45 110 C45 78 68 56 100 56 Z" fill={skin} />
      <path d="M90 153 Q100 158 110 153" fill="none" stroke="#EBC0A0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M47 110 C43 64 76 50 104 50 C134 50 158 66 153 106 C138 84 113 74 92 80 C80 88 62 98 47 110 Z" fill={hair} />
      {/* star hair clip */}
      <path d="M139 61 l2.9 5.9 6.5 .9 -4.7 4.6 1.1 6.5 -5.8 -3.1 -5.8 3.1 1.1 -6.5 -4.7 -4.6 6.5 -.9z" fill="#F9C846" stroke="#1F2A44" strokeWidth="1.5" strokeLinejoin="round" />
      {/* face: smiling eyes, blush, smile */}
      {serious ? (
        <>
          <path d="M75 100 L92 102 M108 102 L125 100" fill="none" stroke="#1B1B22" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="84" cy="111" r="4.2" fill="#1F2A44" />
          <circle cx="116" cy="111" r="4.2" fill="#1F2A44" />
        </>
      ) : (
        <>
          <path d="M77 113 Q84 105 91 113" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
          <path d="M109 113 Q116 105 123 113" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      <circle cx="68" cy="128" r="9.5" fill="#EBB0B0" opacity=".75" />
      <circle cx="132" cy="128" r="9.5" fill="#EBB0B0" opacity=".75" />
      {serious
        ? <path d="M92 133 Q100 135 108 133" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />
        : <path d="M89 130 Q100 140 111 130" fill="none" stroke="#1F2A44" strokeWidth="3" strokeLinecap="round" />}
    </svg>
  );
}

/**
 * Sir Ben, the elderly HR officer (viewBox 220 x 300, waist-up; his lower edge sits behind the desk), drawn from the
 * face reference: light-gray hair cap with slim sideburns (ears visible), thick white brows, round eyes with highlights,
 * a few soft age lines, a hooked nose line and a warm toothy smile; cream Barong Tagalog with collar and embroidery,
 * pink-lanyard ID, and a payslip held in his raised hand (palm behind the page, thumb in front)
 * (thumb on the front, fingertips behind the edge). His other arm rests at his side.
 */
export function SirBen({ className = 'h-[250px]', mood = 'smile' }) {
  const concerned = mood === 'concerned';
  const skin = '#EEC9A8';
  const line = '#D0A484';
  const barong = '#F3E6C8';
  const stitch = '#E0CFA6';
  return (
    <svg viewBox="0 0 220 300" className={`w-auto ${className}`} role="img" aria-label="Sir Ben, the HR officer">
      {/* relaxed arm at his side (below the waist it is behind the desk) */}
      <rect x="34" y="186" width="27" height="114" rx="13" fill={barong} />
      {/* Barong Tagalog: body, embroidery panels, buttoned placket, pointed collar */}
      <path d="M54 182 Q110 162 166 182 L176 300 H44 Z" fill={barong} />
      {[76, 86, 134, 144].map((x) => <line key={x} x1={x} y1="192" x2={x + (x < 110 ? -3 : 3)} y2="300" stroke={stitch} strokeWidth="2" />)}
      {[[81, 214], [81, 240], [81, 266], [139, 214], [139, 240], [139, 266]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 5} l4 5 -4 5 -4 -5z`} fill="none" stroke={stitch} strokeWidth="1.6" strokeLinejoin="round" />
      ))}
      {[206, 232, 258].map((y) => <circle key={y} cx="110" cy={y} r="2.6" fill="#D9C7A0" />)}
      <path d="M93 171 L104 192 L110 178 Z" fill="#F8EFDA" stroke={stitch} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M127 171 L116 192 L110 178 Z" fill="#F8EFDA" stroke={stitch} strokeWidth="1.5" strokeLinejoin="round" />
      {/* ID badge on a pink lanyard */}
      <path d="M99 182 L110 214 L121 182" fill="none" stroke="#E06C8C" strokeWidth="3" strokeLinejoin="round" />
      <rect x="100" y="212" width="20" height="27" rx="3" fill="#fff" stroke="#E06C8C" strokeWidth="1.6" />
      <circle cx="110" cy="222" r="4" fill={skin} />
      <rect x="104" y="230" width="12" height="3" rx="1.5" fill="#E06C8C" />

      {/* raised arm: sleeve up to a cuff at the wrist */}
      <path d="M158 196 L186 242 L184 228" fill="none" stroke={barong} strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
      {/* hand behind the paper: the palm cups the paper's lower edge (fingers hidden behind the page) */}
      <ellipse cx="181" cy="214" rx="12.5" ry="10.5" fill={skin} stroke={line} strokeWidth="1.2" />
      <rect x="173" y="222" width="22" height="9" rx="4" fill="#E8D9B6" transform="rotate(-10 184 226)" />
      {/* payslip */}
      <g transform="rotate(6 192 186)">
        <rect x="172" y="158" width="40" height="54" rx="3" fill="#fff" stroke="#1F2A44" strokeWidth="1.6" />
        <rect x="172" y="158" width="40" height="11" rx="3" fill="#4E9F6B" />
        <text x="179" y="167" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="9" fill="#fff">P</text>
        {[178, 186, 194].map((y) => <line key={y} x1="182" y1={y} x2={y === 194 ? 198 : 206} y2={y} stroke="#C9CEDA" strokeWidth="2" strokeLinecap="round" />)}
      </g>
      {/* thumb in front, pressing on the page just above its lower-left corner */}
      <path d="M174 211 L181 201" stroke={line} strokeWidth="8.4" strokeLinecap="round" />
      <path d="M174 211 L181 201" stroke={skin} strokeWidth="6" strokeLinecap="round" />

      {/* neck */}
      <rect x="98" y="146" width="24" height="30" rx="6" fill="#E3B694" />
      {/* head, drawn in the face reference's proportions (wide face, big forehead, eyes set low), scaled into place */}
      <g transform="translate(49 37) scale(0.615)">
        <ellipse cx="14" cy="150" rx="10" ry="15" fill={skin} />
        <ellipse cx="184" cy="150" rx="10" ry="15" fill={skin} />
        <path d="M11 143 Q8 150 12 157 M187 143 Q190 150 186 157" fill="none" stroke={line} strokeWidth="2" strokeLinecap="round" />
        <path d="M99 66 C150 66 178 96 178 140 C178 178 150 205 99 205 C48 205 20 178 20 140 C20 96 48 66 99 66 Z" fill={skin} />
        {/* light-gray hair: rounded cap and side puffs with a soft outline, a few strand lines */}
        <path d="M18 112 C10 60 50 38 99 38 C148 38 188 60 180 112 C170 92 140 76 99 76 C58 76 28 92 18 112 Z" fill="#DDE0E6" stroke="#C2C6D0" strokeWidth="3" strokeLinejoin="round" />
        {/* sideburns: taper down along the face edge and stop above the ears */}
        <path d="M17 100 C15 114 19 126 27 134 C31 124 31 112 30 100 Z" fill="#DDE0E6" stroke="#C2C6D0" strokeWidth="3" strokeLinejoin="round" />
        <path d="M181 100 C183 114 179 126 171 134 C167 124 167 112 168 100 Z" fill="#DDE0E6" stroke="#C2C6D0" strokeWidth="3" strokeLinejoin="round" />
        <path d="M40 70 Q66 52 98 52 M70 50 Q108 42 146 56 M120 62 Q148 62 164 78" fill="none" stroke="#B9BEC8" strokeWidth="2.6" strokeLinecap="round" />
        {/* thick white brows with a thin gray outline */}
        <path d={concerned ? 'M54 121 Q68 119 84 112 M104 112 Q120 119 134 121' : 'M54 122 Q68 113 84 119 M104 119 Q120 113 134 122'} fill="none" stroke="#C2C6D0" strokeWidth="10" strokeLinecap="round" />
        <path d={concerned ? 'M54 121 Q68 119 84 112 M104 112 Q120 119 134 121' : 'M54 122 Q68 113 84 119 M104 119 Q120 113 134 122'} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
        {/* round eyes with a highlight, crow's feet */}
        <circle cx="69" cy="140" r="7" fill="#1F2A44" />
        <circle cx="119" cy="140" r="7" fill="#1F2A44" />
        <circle cx="71.5" cy="137.5" r="2.2" fill="#fff" />
        <circle cx="121.5" cy="137.5" r="2.2" fill="#fff" />
        <path d="M46 138 l-7 -1.5 M142 138 l7 -1.5" fill="none" stroke={line} strokeWidth="1.8" strokeLinecap="round" opacity=".8" />
        {/* hooked nose line */}
        <path d="M95 147 Q90 160 97 163 Q102 164 104 159" fill="none" stroke={line} strokeWidth="2.6" strokeLinecap="round" />
        {/* a few soft age lines: beside the lips and under the cheeks */}
        <path d="M71 164 Q64 174 70 185 M127 164 Q134 174 128 185" fill="none" stroke={line} strokeWidth="1.8" strokeLinecap="round" opacity=".75" />
        <path d="M52 178 Q57 186 64 190 M146 178 Q141 186 134 190" fill="none" stroke={line} strokeWidth="1.6" strokeLinecap="round" opacity=".6" />
        {/* warm, natural smile centred under the nose (a small, kind closed smile when concerned) */}
        {concerned ? (
          <path d="M84 183 Q99 190 114 183" fill="none" stroke="#1F2A44" strokeWidth="4.5" strokeLinecap="round" />
        ) : (
          <>
            <path d="M75 177 Q99 197 123 177 Q99 183 75 177 Z" fill="#1F2A44" stroke="#1F2A44" strokeWidth="4" strokeLinejoin="round" />
            <path d="M79.5 179.4 Q99 184 118.5 179.4 Q116.5 185.5 99 186.5 Q81.5 185.5 79.5 179.4 Z" fill="#fff" />
          </>
        )}
      </g>
    </svg>
  );
}
