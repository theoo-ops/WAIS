export function Avatar({ kind }) {
  const girl = kind === 'girl';
  const dark = '#3b2a20';
  return (
    <svg viewBox="0 0 70 130" className="h-40 w-auto" role="img" aria-label={girl ? 'School girl' : 'School boy'}>
      {girl ? (
        <>
          <rect x="24" y="98" width="8" height="20" fill="#f5cfa0" /><rect x="38" y="98" width="8" height="20" fill="#f5cfa0" />
          <path d="M18 76h34l6 24H12z" fill="#c62f48" />
        </>
      ) : (
        <><rect x="21" y="78" width="12" height="40" fill="#2a2f4a" /><rect x="37" y="78" width="12" height="40" fill="#2a2f4a" /></>
      )}
      <rect x="19" y="118" width="14" height="6" rx="3" fill="#111" /><rect x="37" y="118" width="14" height="6" rx="3" fill="#111" />
      <rect x="11" y="46" width="9" height="28" rx="4" fill="#fff" /><rect x="50" y="46" width="9" height="28" rx="4" fill="#fff" />
      <rect x="17" y="44" width="36" height="40" rx="8" fill="#fff" />
      <path d={girl ? 'M35 48l-9-5v10zm0 0l9-5v10z' : 'M35 46l-4 8 4 22 4-22z'} fill={girl ? '#c62f48' : '#1f2f4d'} />
      <circle cx="35" cy="26" r="17" fill="#f5cfa0" />
      {girl && <><circle cx="14" cy="34" r="6" fill={dark} /><circle cx="56" cy="34" r="6" fill={dark} /></>}
      <path d={girl ? 'M18 28V24a17 17 0 0134 0v4h-4v-4H22v4z' : 'M18 24a17 17 0 0134 0z'} fill={dark} />
      <circle cx="29" cy="28" r="1.8" fill={dark} /><circle cx="41" cy="28" r="1.8" fill={dark} />
      <path d="M30 35q5 4 10 0" stroke={dark} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Teller({ className = 'h-40' }) {
  return (
    <svg viewBox="0 0 120 150" className={`w-auto ${className}`} role="img" aria-label="Ms. Cent, the bank teller">
      <path d="M14 150c0-34 14-64 46-64s46 30 46 64z" fill="#2f9e6f" />
      <path d="M46 88l14 16 14-16z" fill="#f5cfa0" />
      <circle cx="60" cy="20" r="14" fill="#2b1d16" />
      <circle cx="60" cy="48" r="28" fill="#f5cfa0" />
      <path d="M32 46a28 28 0 0156 0q-28-12-56 0z" fill="#2b1d16" />
      <circle cx="30" cy="68" r="10" fill="#f5cfa0" /><circle cx="90" cy="68" r="10" fill="#f5cfa0" />
      <circle cx="50" cy="54" r="2.6" fill="#2b1d16" /><circle cx="70" cy="54" r="2.6" fill="#2b1d16" />
      <path d="M51 64q9 8 18 0" stroke="#2b1d16" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
