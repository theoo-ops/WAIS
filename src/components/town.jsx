import { forwardRef, useEffect, useId, useRef, useState } from 'react';

/* Chunky "game" pill button for the Savvy Town screens. */
const PILL =
  'inline-flex touch-manipulation select-none items-center justify-center gap-1.5 rounded-full px-[22px] font-display font-bold leading-none ' +
  'shadow-btn transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 ' +
  'active:translate-y-[3px] active:shadow-btn-press active:duration-75 ' +
  'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-town-ink ' +
  'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0 disabled:active:translate-y-0 ' +
  'motion-reduce:transition-none motion-reduce:hover:translate-y-0';

const TONES = {
  orange: 'bg-town-orange text-town-ink',
  teal: 'bg-town-teal text-white',
  coral: 'bg-town-coral text-white',
};

export const Pill = forwardRef(function Pill({ tone = 'orange', className = '', type = 'button', ...props }, ref) {
  return <button ref={ref} type={type} className={`${PILL} ${TONES[tone]} ${className}`} {...props} />;
});

/** Round "W" logo: teal ring, yellow disc, navy letter. */
export function Badge({ small = false, className = '' }) {
  const size = small ? 'h-7 w-7 border-2 pt-0.5 text-base shadow-[0_0_0_2px_#fff]' : 'h-[72px] w-[72px] border-[5px] pt-1 text-[40px] shadow-[0_0_0_2px_#fff,0_10px_30px_rgba(31,42,68,.12)]';
  return (
    <div aria-hidden className={`grid shrink-0 place-items-center rounded-full border-town-teal bg-town-sun font-display font-extrabold leading-none text-town-ink ${size} ${className}`}>
      W
    </div>
  );
}

/** White card with the signature 3px teal border. */
export function TownCard({ className = '', children }) {
  return <div className={`relative rounded-[26px] border-[3px] border-town-teal bg-white shadow-card ${className}`}>{children}</div>;
}

/** Moves focus to the screen heading when the screen mounts, so keyboard and screen-reader users land in the right place. */
export function useScreenFocus() {
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  return ref;
}

/* ---------- Icons (24px grid, navy outline, round caps) ---------- */
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const Icon = {
  play: (p) => <svg viewBox="0 0 24 24" aria-hidden {...p}><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l10.6-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2z" fill="currentColor" /></svg>,
  restart: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} strokeWidth={2.6} {...p}><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4.5v4h4" /></svg>,
  pin: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
  cart: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2.5 3.5h2.8l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L21 7.5H6.1" /></svg>,
  star: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z" /></svg>,
  check: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} strokeWidth={3} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  arrows: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M3 12h18" /><path d="M7 8l-4 4 4 4" /><path d="M17 8l4 4-4 4" /></svg>,
  tag: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M3 12.6V4.5A1.5 1.5 0 0 1 4.5 3h8.1a1.5 1.5 0 0 1 1.06.44l7 7a1.5 1.5 0 0 1 0 2.12l-8.1 8.1a1.5 1.5 0 0 1-2.12 0l-7-7A1.5 1.5 0 0 1 3 12.6z" /><circle cx="8" cy="8" r="1.6" /></svg>,
  mail: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>,
  at: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><circle cx="12" cy="12" r="3.6" /><path d="M15.6 12v1.6a2.6 2.6 0 0 0 5.2 0V12a8.8 8.8 0 1 0-3.6 7.1" /></svg>,
  doc: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 12h6M9 16h6" /></svg>,
  peso: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M8 20V4h5a4.5 4.5 0 0 1 0 9H8" /><path d="M5.5 7.5h13M5.5 10.5h13" /></svg>,
  bag: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M5 8h14l-1 12.5H6z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></svg>,
  lock: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} strokeWidth={2.6} {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>,
  unlock: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 7.6-1.8" /></svg>,
  badge: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><circle cx="12" cy="9" r="6" /><path d="M8.5 14l-1.5 7 5-2.5 5 2.5-1.5-7" /></svg>,
  calendar: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h2M14 14h2M8 17h2" /></svg>,
  chart: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M4 20h16" /><rect x="6" y="11" width="3" height="7" rx="1" /><rect x="10.5" y="6" width="3" height="12" rx="1" /><rect x="15" y="9" width="3" height="9" rx="1" /></svg>,
  fork: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9" /><path d="M17 21V3c-2 1.5-3 4-3 7v3h3" /></svg>,
  bus: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><rect x="4" y="3.5" width="16" height="14" rx="3" /><path d="M4 11h16M8 21v-3.5M16 21v-3.5" /><circle cx="8" cy="14.5" r=".8" fill="currentColor" /><circle cx="16" cy="14.5" r=".8" fill="currentColor" /></svg>,
  gift: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><rect x="3.5" y="8.5" width="17" height="4" rx="1" /><path d="M5 12.5v8h14v-8M12 8.5v12" /><path d="M12 8.5C10 4 6.5 5 7.5 7.5c.5 1 2.5 1 4.5 1zM12 8.5c2-4.5 5.5-3.5 4.5-1-.5 1-2.5 1-4.5 1z" /></svg>,
  alert: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M12 3.5L2.5 20h19z" /><path d="M12 10v4.5" /><circle cx="12" cy="17.3" r=".9" fill="currentColor" /></svg>,
  phone: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></svg>,
  chat: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M4 5.5h16v10H10l-4 3.5v-3.5H4z" /><path d="M8 9.5h8M8 12.5h5" /></svg>,
  link: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1" /><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" /></svg>,
  flag: (p) => <svg viewBox="0 0 24 24" aria-hidden {...p}><path d="M6 21V4" stroke="#1F2A44" strokeWidth="2" strokeLinecap="round" /><path d="M6 4.5h11l-2.5 4 2.5 4H6z" fill="#E5484D" stroke="#1F2A44" strokeWidth="1.5" strokeLinejoin="round" /></svg>,
  search: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5.5 5.5" /></svg>,
  shield: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.2-7.5 9.5-4.3-1.3-7.5-4.9-7.5-9.5V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>,
  bankb: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M3 9.5L12 4l9 5.5z" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20.5h18" /></svg>,
  piggy: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><path d="M4.5 12.5c0-3.6 3.4-6 7.5-6 2 0 3.8.5 5.1 1.5l2.4-1v3c.6.7 1 1.5 1.2 2.5H22v3h-1.5c-.6 1.2-1.6 2.2-2.9 2.8V20h-3v-1.2h-3.2V20h-3v-1.9c-2.3-1.1-3.9-3.2-3.9-5.6z" /><circle cx="16.5" cy="11" r=".7" fill="currentColor" /><path d="M10 8.8h3" /></svg>,
  coin: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.5 0-2.6.8-2.6 2s1.1 1.6 2.6 2 2.7.8 2.7 2.1-1.2 2-2.7 2c-1.2 0-2.2-.5-2.7-1.3M12 6.5v11" /></svg>,
  goRight: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><circle cx="5" cy="12" r="1.6" fill="currentColor" /><path d="M8 12h12M16 8l4 4-4 4" /></svg>,
  checkCircle: (p) => <svg viewBox="0 0 24 24" aria-hidden {...stroke} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M8.2 12.3l2.6 2.6 5-5.3" /></svg>,
  grip: (p) => <svg viewBox="0 0 24 24" aria-hidden {...p}>{[7, 12, 17].map((y) => [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="currentColor" />))}</svg>,
  left: (p) => <svg viewBox="0 0 24 24" aria-hidden {...p}><path d="M15.5 5.5v13L6 12z" fill="currentColor" /></svg>,
  right: (p) => <svg viewBox="0 0 24 24" aria-hidden {...p}><path d="M8.5 5.5v13L18 12z" fill="currentColor" /></svg>,
};

/** Teal "Bag" pill that opens a popover with the wallet and what's in the bag. items: [{ label, count }] */
export function BagButton({ wallet, items, heading = 'In your bag', className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const id = useId();
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey, true); };
  }, [open]);
  return (
    <div ref={ref} className={`absolute z-30 ${className}`}>
      <Pill tone="teal" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="h-9 min-w-[110px] text-[18px] font-extrabold">
        Bag
      </Pill>
      {open && (
        <div id={id} role="dialog" aria-label="Bag" className="absolute right-0 top-12 w-[240px] rounded-2xl border-[3px] border-town-teal bg-white p-3.5 text-left shadow-card motion-safe:animate-pop">
          <p className="flex items-center justify-between rounded-xl bg-town-mint px-3 py-1.5 font-display text-[16px] font-bold text-town-ink">
            <span>Wallet</span><span>₱{wallet}</span>
          </p>
          <h3 className="mt-3 font-body text-[11px] font-extrabold uppercase tracking-wide text-town-muted">{heading}</h3>
          {items.length ? (
            <ul className="mt-1 space-y-1">
              {items.map((it) => (
                <li key={it.label} className={`flex justify-between font-body text-[14px] font-bold ${it.want ? 'text-town-coral' : 'text-town-ink'}`}>
                  <span>{it.label}{it.want ? ' (want)' : ''}</span><span>{it.value ?? `×${it.count}`}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-1 font-body text-[13px] font-semibold text-town-muted">Your bag is empty.</p>}
        </div>
      )}
    </div>
  );
}

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Counts from the previous value to the new one (instantly under reduced motion). */
export function CountTo({ value, from: startAt }) {
  const [shown, setShown] = useState(startAt ?? value);
  const from = useRef(startAt ?? value);
  useEffect(() => {
    if (reduceMotion()) { setShown(value); from.current = value; return undefined; }
    const start = performance.now();
    const a = from.current;
    let raf;
    const step = (t) => {
      const k = Math.min(1, (t - start) / 450);
      setShown(Math.round(a + (value - a) * k));
      if (k < 1) raf = requestAnimationFrame(step); else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}

