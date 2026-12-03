import { useEffect, useState } from 'react';
import { PLAYER_REPLY, SHOPS } from '../../data/chapter4.js';
import { BagButton, Pill } from '../../components/town.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** 4-4.1 / 4-4.2: chat with the chosen shop's seller; your reply appears after 1s. */
export default function SellerChat({ shop, wallet, name = 'Player', onPay, onExit }) {
  const { seller } = SHOPS[shop];
  const [replied, setReplied] = useState(reduceMotion);
  useEffect(() => {
    if (replied) return undefined;
    const t = setTimeout(() => setReplied(true), 1000);
    return () => clearTimeout(t);
  }, [replied]);

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label={`Chat with the Shop ${shop} seller`}>
      <SkyFrame sun={false} clouds={false} />
      <p className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">Chapter 4: Scam Chat</p>
      <BagButton wallet={wallet} items={[]} className="right-6 top-3.5" />

      <div className="absolute left-[150px] top-[72px] flex h-[366px] w-[660px] flex-col rounded-[26px] bg-white px-7 pb-6 pt-5 shadow-card">
        <p className="font-body text-[11px] font-extrabold uppercase tracking-wide text-town-muted">Shop {shop} · Chat</p>
        <ol className="mt-3 flex flex-col gap-4" aria-live="polite">
          <li className="flex items-start gap-3 motion-safe:animate-pop">
            <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-town-ink bg-[#C9CEDA] font-display text-[22px] font-extrabold leading-none text-white">?</span>
            <div className="max-w-[440px] rounded-2xl rounded-tl-md bg-[#EEF0F4] px-4 py-2.5">
              <p className="font-display text-[13px] font-bold leading-none text-town-muted">Seller</p>
              <p className="mt-1 font-body text-[16px] font-bold leading-snug text-town-ink">{seller}</p>
            </div>
          </li>
          {replied && (
            <li className="flex justify-end motion-safe:animate-pop">
              <div className="max-w-[420px] rounded-2xl rounded-tr-md border-2 border-town-teal bg-town-teal-tint px-4 py-2.5">
                <p className="font-display text-[13px] font-bold leading-none text-[#3E9F8E]">{name}</p>
                <p className="mt-1 font-body text-[16px] font-bold leading-snug text-town-ink">{PLAYER_REPLY}</p>
              </div>
            </li>
          )}
        </ol>
        <Pill tone="teal" className="mt-auto h-[50px] w-full text-[22px] font-extrabold" onClick={onPay}>Pay Now!</Pill>
      </div>

      <Pill tone="coral" className="absolute bottom-6 right-6 h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
    </section>
  );
}
