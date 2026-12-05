import { BagButton, Pill } from '../../components/town.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';

/**
 * Sky frame (no sun or clouds unless `sky`), label, Bag, Exit and the large teal-bordered panel (5-4, 5-5, 6-4).
 * Pass `onPause` to show a Pause / Resume button beside Exit (`paused` sets its label).
 */
export function BankPanel({ label, ariaLabel, wallet, onExit, onPause, paused = false, sky = false, children }) {
  return (
    <section className="absolute inset-0 overflow-hidden" aria-label={ariaLabel}>
      <SkyFrame sun={sky} clouds={sky} />
      <p className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">{label}</p>
      <BagButton wallet={wallet} items={[]} className="right-6 top-3.5" />
      <div className="absolute left-[24px] top-[66px] flex h-[378px] w-[912px] flex-col gap-3 rounded-[24px] border-[3px] border-town-teal bg-white px-5 py-4 shadow-card">
        {children}
      </div>
      {onPause && (
        <Pill tone="orange" className="absolute bottom-6 right-[148px] h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onPause}>{paused ? 'Resume' : 'Pause'}</Pill>
      )}
      <Pill tone="coral" className="absolute bottom-6 right-6 h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
    </section>
  );
}

/** Row of four stat pills; the first is butter, the rest white with a teal outline. */
export function StatRow({ stats }) {
  return (
    <ul className="grid grid-cols-4 gap-3" aria-label="Status">
      {stats.map((s, i) => (
        <li key={i} className={`grid h-[30px] place-items-center rounded-full border-2 font-body text-[12px] font-extrabold text-town-ink ${i ? 'border-town-teal bg-white' : 'border-[#F2D38A] bg-town-butter'}`}>
          {s}
        </li>
      ))}
    </ul>
  );
}

/** Ms. Carla's live tip row. */
export function CarlaTip({ text }) {
  return (
    <p className="flex h-[42px] items-center gap-3 rounded-full border-2 border-[#F2D38A] bg-vn-box px-3 font-body text-[13px] font-bold text-town-ink" aria-live="polite">
      <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-[#E0B08A] bg-[#F6D5BB] font-display text-[10px] font-extrabold text-[#7A2347]">MC</span>
      <span><b className="font-extrabold">Ms. Carla:</b> {text}</span>
    </p>
  );
}

/** Small rounded action chip used in the bottom rows. */
export function Chip({ className = '', ...props }) {
  return (
    <button
      type="button"
      className={`h-[36px] rounded-full border-2 px-4 font-body text-[13px] font-extrabold transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-[2px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-town-ink disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 motion-reduce:transition-none ${className}`}
      {...props}
    />
  );
}
