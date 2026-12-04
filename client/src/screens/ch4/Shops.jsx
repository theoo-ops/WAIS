import { HEADER_TEXT, SHOPS } from '../../data/chapter4.js';
import { BagButton, Pill, useScreenFocus } from '../../components/town.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';

function ShopCard({ shop, onPick }) {
  return (
    <article className="flex flex-1 flex-col rounded-[20px] border-2 border-town-teal bg-town-mint px-5 pb-4 pt-3" aria-label={`Shop ${shop.id}`}>
      <h3 className="font-display text-[22px] font-extrabold leading-tight text-town-ink">Shop {shop.id}</h3>
      <dl className="mt-1 space-y-1.5">
        {shop.rows.map((r) => (
          <div key={r.label} className="rounded-xl bg-white px-3 py-1">
            <dt className="font-body text-[10.5px] font-extrabold uppercase tracking-wide text-town-muted">{r.label}</dt>
            <dd className={`text-town-ink ${r.mono ? 'font-mono text-[13px] font-semibold' : 'font-body text-[14px] font-extrabold'}`}>
              {r.value}{r.note && <span className="ml-1.5 font-bold text-town-muted">{r.note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <Pill tone="orange" className="mt-auto h-[40px] w-full shrink-0 text-[19px] font-extrabold" onClick={() => onPick(shop.id)}>
        Shop {shop.id}
      </Pill>
    </article>
  );
}

/** 4-4: compare the two online shops and pick one. */
export default function Shops({ wallet, onPick, onExit }) {
  const heading = useScreenFocus();
  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Chapter 4, shops">
      <SkyFrame sun={false} clouds={false} />
      <p className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">Chapter 4: Shops</p>
      <h2 ref={heading} tabIndex={-1} className="absolute left-1/2 top-[18px] -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-6 py-1.5 font-display text-[18px] font-bold text-town-ink shadow-card outline-none">
        {HEADER_TEXT}
      </h2>
      <BagButton wallet={wallet} items={[]} className="right-6 top-3.5" />

      <div className="absolute left-[70px] top-[72px] flex h-[366px] w-[820px] gap-5 rounded-[26px] bg-white p-5 shadow-card">
        <ShopCard shop={SHOPS.A} onPick={onPick} />
        <ShopCard shop={SHOPS.B} onPick={onPick} />
      </div>

      <Pill tone="coral" className="absolute bottom-6 right-6 h-[40px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
    </section>
  );
}
