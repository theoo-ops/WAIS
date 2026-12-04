const INK = '#1F2A44';

/** Falling grocery items, drawn on a 60x60 grid. */
export function ItemArt({ id, className = 'h-[52px] w-[52px]' }) {
  return (
    <svg viewBox="0 0 60 60" className={className} aria-hidden>
      {ART[id]}
    </svg>
  );
}

const ART = {
  rice: (
    <>
      <path d="M16 18 C14 30 12 44 14 52 h32 c2-8 0-22-2-34z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M18 18 q12 -8 24 0 l-4 -8 h-16z" fill="#F3E3C3" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="18" y="16" width="24" height="4" rx="2" fill="#E0974A" />
      <text x="30" y="40" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="11" fill={INK}>RICE</text>
    </>
  ),
  eggs: (
    <>
      <ellipse cx="18" cy="30" rx="8" ry="10" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <ellipse cx="30" cy="28" rx="8" ry="10" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <ellipse cx="42" cy="30" rx="8" ry="10" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M6 36 h48 l-4 14 h-40z" fill="#C9A57A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  soap: (
    <>
      <circle cx="44" cy="14" r="5" fill="#fff" stroke="#7FB8D6" strokeWidth="2" />
      <circle cx="35" cy="9" r="3" fill="#fff" stroke="#7FB8D6" strokeWidth="2" />
      <rect x="10" y="22" width="40" height="26" rx="9" fill="#A9D8F0" stroke={INK} strokeWidth="2.5" />
      <rect x="16" y="28" width="28" height="14" rx="5" fill="#D6EEFA" />
      <text x="30" y="39" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="9" fill={INK}>SOAP</text>
    </>
  ),
  busfare: (
    <>
      <path d="M6 18 h48 v8 a4 4 0 0 0 0 8 v8 h-48 v-8 a4 4 0 0 0 0 -8z" fill="#A8DCC8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="40" y1="20" x2="40" y2="40" stroke={INK} strokeWidth="1.5" strokeDasharray="3 3" />
      <text x="22" y="34" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="11" fill={INK}>BUS</text>
      <text x="47" y="34" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="11" fill={INK}>₱</text>
    </>
  ),
  soda: (
    <>
      <rect x="18" y="8" width="24" height="46" rx="6" fill="#E5484D" stroke={INK} strokeWidth="2.5" />
      <rect x="20" y="8" width="20" height="5" rx="2" fill="#C9CEDA" />
      <rect x="18" y="26" width="24" height="10" fill="#fff" />
      <path d="M22 31 q4 -4 8 0 t8 0" fill="none" stroke="#E5484D" strokeWidth="2" />
    </>
  ),
  chips: (
    <>
      <path d="M14 10 h32 l-2 6 l2 6 l-2 22 l2 6 l-2 4 h-28 l-2 -4 l2 -6 l-2 -22 l2 -6z" fill="#F7DC8A" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="15" y="26" width="30" height="10" fill="#E5484D" />
      <text x="30" y="34" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="8" fill="#fff">CHIPS</text>
    </>
  ),
  candy: (
    <>
      <path d="M16 30 L4 20 L6 40 Z" fill="#F0A3A8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M44 30 L56 20 L54 40 Z" fill="#F0A3A8" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="30" cy="30" r="14" fill="#F06575" stroke={INK} strokeWidth="2.5" />
      <path d="M22 26 q8 -6 16 0" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  sneakers: (
    <>
      <ellipse cx="28" cy="40" rx="27" ry="14" fill="#FBEBB5" opacity=".9" />
      <path d="M6 44 C6 34 10 26 16 24 l6 6 c6 4 14 4 20 6 c8 2 12 4 12 8 v2 H6z" fill="#F9C846" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="5" y="44" width="50" height="7" rx="3.5" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <path d="M20 30 l4 -3 M25 33 l4 -3 M30 35 l4 -3" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <g transform="translate(46 13)">
        <path d="M0 -13 L3.5 -7 L10 -9 L8 -2.5 L13 1 L7.5 4 L8.5 10.5 L2 8.5 L-2 13 L-4 7 L-10.5 8 L-8 2 L-13 -1.5 L-7 -4 L-8 -10.5 L-2 -8z" fill="#E5484D" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <text y="-1" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="6.5" fill="#fff">70%</text>
        <text y="5.5" textAnchor="middle" fontFamily='"Baloo 2", sans-serif' fontWeight="800" fontSize="6.5" fill="#fff">OFF</text>
      </g>
    </>
  ),
};

/** Shopping cart the player steers. */
export function Cart({ className = 'h-[60px] w-[110px]' }) {
  return (
    <svg viewBox="0 0 110 60" className={className} aria-hidden>
      <path d="M2 6 h12 l6 6" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 10 h88 l-10 32 h-70z" fill="#5CBFAE" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {[36, 54, 72].map((x) => <line key={x} x1={x} y1="12" x2={x - 2} y2="40" stroke="#fff" strokeWidth="2" opacity=".85" />)}
      <line x1="20" y1="25" x2="99" y2="25" stroke="#fff" strokeWidth="2" opacity=".85" />
      <circle cx="32" cy="51" r="6" fill="#fff" stroke={INK} strokeWidth="3" />
      <circle cx="84" cy="51" r="6" fill="#fff" stroke={INK} strokeWidth="3" />
    </svg>
  );
}
