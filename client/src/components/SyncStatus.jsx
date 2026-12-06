import { useEffect, useState } from 'react';
import { Pill } from './town.jsx';

const SHOW_SAVING_AFTER_MS = 400; // a quick save never flashes a "Saving…" pill
const SAVED_FOR_MS = 1400;
const ERROR_FOR_MS = 5000;

/**
 * The small save-state pill: bottom-left on most screens, top-center on the map (whose corners hold labels). Hidden while everything is fine; shows
 * "Saving…" only for slow saves, a brief "Saved", the offline state with a Retry button, or a refused save.
 * sync = { status: 'idle' | 'saving' | 'saved' | 'offline' | 'error', message }
 */
export default function SyncStatus({ sync, pending = 0, onRetry, placement = 'bottom' }) {
  const [shown, setShown] = useState(null);

  useEffect(() => {
    if (sync.status === 'saving') {
      const t = setTimeout(() => setShown('saving'), SHOW_SAVING_AFTER_MS);
      return () => clearTimeout(t);
    }
    if (sync.status === 'saved') {
      setShown((s) => (s === 'saving' || s === 'offline' ? 'saved' : null)); // only confirm what we showed
      const t = setTimeout(() => setShown(null), SAVED_FOR_MS);
      return () => clearTimeout(t);
    }
    if (sync.status === 'error') {
      setShown('error');
      const t = setTimeout(() => setShown(null), ERROR_FOR_MS);
      return () => clearTimeout(t);
    }
    setShown(sync.status === 'offline' ? 'offline' : null);
    return undefined;
  }, [sync.status]);

  const visible = shown !== null;
  const tone = shown === 'offline' || shown === 'error' ? 'border-vn-alert bg-town-pink-tint' : 'border-town-teal bg-white';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-none absolute z-50 flex items-center gap-2 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-opacity ${
        placement === 'top' ? 'left-1/2 top-3 -translate-x-1/2' : 'bottom-3 left-3'
      } ${
        visible ? 'translate-y-0 scale-100 opacity-100' : `${placement === 'top' ? '-translate-y-1' : 'translate-y-1'} scale-95 opacity-0 duration-150 motion-reduce:translate-y-0 motion-reduce:scale-100`
      }`}
    >
      <span className={`flex h-[30px] items-center gap-2 rounded-full border-2 px-3.5 pt-0.5 font-display text-[13px] font-bold leading-none text-town-ink shadow-card ${tone}`}>
        <Dot kind={shown} />
        {shown === 'saving' && 'Saving…'}
        {shown === 'saved' && 'Saved'}
        {shown === 'offline' && (sync.message ?? 'Offline. Saved on this device.')}
        {shown === 'error' && (sync.message ?? 'Could not save that.')}
        {shown === 'offline' && pending > 0 && <span className="font-body text-[11px] font-extrabold text-town-muted">{pending} waiting</span>}
      </span>
      {shown === 'offline' && (
        <Pill tone="orange" className="pointer-events-auto h-[30px] min-w-[72px] text-[13px] font-extrabold active:scale-[0.97]" onClick={onRetry}>
          Retry
        </Pill>
      )}
    </div>
  );
}

function Dot({ kind }) {
  if (kind === 'saving') return <span aria-hidden className="h-3 w-3 animate-spin rounded-full border-2 border-town-teal border-t-transparent motion-reduce:animate-none" />;
  if (kind === 'saved') return <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-town-status-green" />;
  return <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-vn-alert" />;
}
