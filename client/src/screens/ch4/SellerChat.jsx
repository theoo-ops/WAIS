import { useEffect, useRef, useState } from 'react';
import { useSound } from '../../audio/SoundContext.jsx';
import { PLAYER_REPLY, SHOPS } from '../../data/chapter4.js';
import { BagButton, Pill } from '../../components/town.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const PROOF_REPLY = {
  A: 'No time for photos! Another buyer is asking. Send ₱3,500 via personal bank transfer right now.',
  B: 'Sure! Here is a photo of the sealed box and our store receipt. You can pay via Cash on Delivery or e-wallet.',
};

const choiceClass =
  'h-[36px] w-full touch-manipulation select-none rounded-full border-2 border-town-teal bg-town-mint px-4 font-body text-[14px] font-extrabold text-town-ink transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:bg-town-teal-tint active:translate-y-px focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[2px] focus-visible:outline-town-ink motion-reduce:transition-none motion-reduce:hover:translate-y-0';

/** 4-4.1 / 4-4.2: chat with the chosen shop's seller; player can pay, ask for proof, or walk away. */
export default function SellerChat({ shop, wallet, name = 'Player', onPay, onWalkAway, onExit }) {
  const { seller } = SHOPS[shop];
  const [asked, setAsked] = useState(false);
  const [sellerReplied, setSellerReplied] = useState(false);
  const listRef = useRef(null);
  const play = useSound();

  useEffect(() => { play('message'); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- the seller's first message
  useEffect(() => { if (sellerReplied) play('message'); }, [sellerReplied]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!asked || sellerReplied) return undefined;
    if (reduceMotion()) {
      setSellerReplied(true);
      return undefined;
    }
    const t = setTimeout(() => setSellerReplied(true), 800);
    return () => clearTimeout(t);
  }, [asked, sellerReplied]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [asked, sellerReplied]);

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label={`Chat with the Shop ${shop} seller`}>
      <SkyFrame sun={false} clouds={false} />
      <p className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">Chapter 4: Scam Chat</p>
      <BagButton wallet={wallet} items={[]} className="right-6 top-3.5" />

      <div className="absolute left-[150px] top-[64px] flex h-[386px] w-[660px] flex-col rounded-[26px] border-[3px] border-town-teal bg-white px-6 pb-4 pt-4 shadow-card">
        <p className="font-body text-[11px] font-extrabold uppercase tracking-wide text-town-muted">Shop {shop} · Chat</p>

        <ol ref={listRef} className="mt-2 flex flex-1 flex-col gap-3 overflow-y-auto rounded-2xl bg-[#F4F9FA] p-3" aria-live="polite">
          <li className="flex items-start gap-2.5 motion-safe:animate-pop">
            <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-town-ink bg-[#C9CEDA] font-display text-[18px] font-extrabold leading-none text-white">?</span>
            <div className="max-w-[440px] rounded-2xl rounded-tl-md bg-white px-3.5 py-2 shadow-sm">
              <p className="font-display text-[12px] font-bold leading-none text-town-muted">Seller</p>
              <p className="mt-1 font-body text-[14.5px] font-bold leading-snug text-town-ink">{seller}</p>
            </div>
          </li>

          {asked && (
            <li className="flex justify-end motion-safe:animate-pop">
              <div className="max-w-[420px] rounded-2xl rounded-tr-md border-2 border-town-teal bg-town-teal-tint px-3.5 py-2">
                <p className="font-display text-[12px] font-bold leading-none text-[#3E9F8E]">{name}</p>
                <p className="mt-1 font-body text-[14.5px] font-bold leading-snug text-town-ink">{PLAYER_REPLY}</p>
              </div>
            </li>
          )}

          {sellerReplied && (
            <li className="flex items-start gap-2.5 motion-safe:animate-pop">
              <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-town-ink bg-[#C9CEDA] font-display text-[18px] font-extrabold leading-none text-white">?</span>
              <div className="max-w-[440px] rounded-2xl rounded-tl-md bg-white px-3.5 py-2 shadow-sm">
                <p className="font-display text-[12px] font-bold leading-none text-town-muted">Seller</p>
                <p className="mt-1 font-body text-[14.5px] font-bold leading-snug text-town-ink">{PROOF_REPLY[shop]}</p>
              </div>
            </li>
          )}
        </ol>

        <div className="mt-3 flex flex-col gap-2">
          <button type="button" className={choiceClass} onClick={onPay}>
            {shop === 'A' ? 'Pay now to hold it' : 'Pay safely now'}
          </button>
          {!asked && (
            <button type="button" className={choiceClass} onClick={() => setAsked(true)}>
              Ask for proof first
            </button>
          )}
          <button type="button" className={choiceClass} onClick={onWalkAway || onExit}>
            Walk away
          </button>
        </div>
      </div>

      <Pill tone="coral" className="absolute bottom-4 right-6 h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
    </section>
  );
}