import { Component, Suspense, useEffect, useState } from 'react';
import { Pill, TownCard } from './town.jsx';

const SHOW_AFTER_MS = 300; // a prefetched or fast chapter never flashes the loading card

/** Shown while a chapter's file is still downloading (only if it takes longer than 300 ms). */
function Loading() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), SHOW_AFTER_MS);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="absolute inset-0 grid place-items-center motion-safe:animate-fade" role="status" aria-live="polite">
      <TownCard className="flex items-center gap-3 px-6 py-4">
        <span aria-hidden className="h-5 w-5 animate-spin rounded-full border-[3px] border-town-teal border-t-transparent motion-reduce:animate-none" />
        <span className="font-display text-[18px] font-bold text-town-ink">Loading…</span>
      </TownCard>
    </div>
  );
}

/**
 * If a chapter's file cannot be loaded (offline, or a new deploy replaced it while this tab was open), show a
 * friendly card instead of a broken screen. Progress is in the browser, so reloading loses nothing.
 */
class LoadError extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(err) {
    console.warn(`[wais] a screen failed to load: ${err?.message ?? err}`);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="absolute inset-0 grid place-items-center bg-town-ink/20" role="alert">
        <TownCard className="flex w-[380px] flex-col items-center px-8 pb-6 pt-5 text-center">
          <h2 className="font-display text-[24px] font-extrabold leading-tight text-town-ink">This part didn&apos;t load</h2>
          <p className="mt-1.5 font-body text-[14px] font-semibold text-town-muted">Check your connection, then reload. Your progress is saved.</p>
          <Pill tone="orange" className="mt-4 h-[38px] min-w-[130px] text-[16px] font-extrabold active:scale-[0.97]" onClick={() => location.reload()}>Reload</Pill>
        </TownCard>
      </div>
    );
  }
}

/** Wraps one screen: a loading card while its chapter downloads, and an error card if it cannot. */
export default function ScreenBoundary({ children }) {
  return (
    <LoadError>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </LoadError>
  );
}
