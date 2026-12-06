import { useCallback, useEffect, useRef, useState } from 'react';
import { CATCH_TUNING as T, EMPTY_CAUGHT, ITEM_BY_ID, NEEDS, NEED_TOTAL, WANTS } from '../../data/chapter1.js';
import { BagButton, Icon, Pill, TownCard } from '../../components/town.jsx';
import { Cart, ItemArt } from '../../components/Items.jsx';
import { SkyFrame } from '../../components/SkyFrame.jsx';
import { useSound } from '../../audio/SoundContext.jsx';

/* Play-area size inside the panel (the stage is a fixed 960x540, so these are real layout px). */
const W = 866;
const H = 252;
const ITEM = 72;
const CART_W = 120;
const CART_Y = H - 66;

const mmss = (s) => `00:${String(Math.max(0, Math.ceil(s))).padStart(2, '0')}`;

function StatPill({ tone, children }) {
  const tones = {
    mint: 'bg-town-mint border-town-teal',
    butter: 'bg-town-butter border-[#EBCB72]',
    blue: 'bg-town-field border-town-teal',
  };
  return (
    <span className={`grid h-8 flex-1 place-items-center rounded-full border-2 pt-0.5 font-display text-[15px] font-bold leading-none text-town-ink ${tones[tone]}`}>
      {children}
    </span>
  );
}

/**
 * 1-4: catch the Needs on the shopping list, dodge the Wants.
 * The world lives in a ref and is stepped by requestAnimationFrame; React re-renders once per frame.
 */
export default function CatchGame({ budget, onFinish, onExit, hold: held = false }) {
  const world = useRef(null);
  if (!world.current) {
    world.current = { items: [], pops: [], cartX: (W - CART_W) / 2, dir: 0, time: T.seconds, spawnIn: 1, shinyIn: 4, lastX: -999, nextId: 1, ended: false };
  }
  const [, setFrame] = useState(0);
  const [hud, setHud] = useState({ caught: EMPTY_CAUGHT, wants: [], spent: 0, score: 0, last: '' });
  const hudRef = useRef(hud);
  hudRef.current = hud;
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused || held; // `hold`: the clock waits while the "Before you start" guide is open
  const [announce, setAnnounce] = useState('');
  const areaRef = useRef(null);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;
  const play = useSound();
  const playRef = useRef(play); // the game loop reads it from a ref, like onFinish
  playRef.current = play;

  const end = useCallback(() => {
    const w = world.current;
    if (w.ended) return;
    w.ended = true;
    if (w.time <= 0) playRef.current('timeUp');
    const { caught, wants, spent, score } = hudRef.current;
    setTimeout(() => finishRef.current({ caught, wants, spent, score }), 650);
  }, []);

  const catchItem = useCallback((item) => {
    const w = world.current;
    const def = ITEM_BY_ID[item.kind];
    const h = hudRef.current;
    const isNeed = !def.shiny && h.caught[item.kind] !== undefined;
    if (budget - h.spent < def.price) {
      w.pops.push({ id: w.nextId++, x: w.cartX + CART_W / 2, good: false, text: 'No money!', ttl: 0.7 });
      playRef.current('bad');
      setAnnounce(`Not enough money for ${def.name}.`);
      return;
    }
    const next = isNeed
      ? { ...h, caught: { ...h.caught, [item.kind]: h.caught[item.kind] + 1 }, spent: h.spent + def.price, score: h.score + T.pointsNeed, last: def.name }
      : { ...h, wants: [...h.wants, item.kind], spent: h.spent + def.price, score: h.score + T.pointsWant, last: def.name };
    hudRef.current = next; // so a second catch in the same frame builds on this one
    playRef.current(isNeed ? 'good' : 'bad');
    setHud(next);
    w.pops.push({ id: w.nextId++, x: w.cartX + CART_W / 2, good: isNeed, text: isNeed ? `+${T.pointsNeed}` : `-₱${def.price}`, ttl: 0.7 });
    setAnnounce(`${isNeed ? 'Caught' : 'Oops, a want:'} ${def.name}. Score ${next.score}. Budget ₱${budget - next.spent}.`);
    if (NEEDS.every((n) => next.caught[n.id] >= n.need)) end();
  }, [budget, end]);

  // Game loop
  useEffect(() => {
    let raf;
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = world.current;
      if (!pausedRef.current && !w.ended) {
        w.time -= dt;
        if (w.time <= 0) { w.time = 0; end(); }
        const sec = Math.ceil(w.time); // a tick for each of the last five seconds
        if (sec !== w.lastSec) { w.lastSec = sec; if (sec > 0 && sec <= 5) playRef.current('tick'); }
        w.cartX = Math.max(0, Math.min(W - CART_W, w.cartX + w.dir * T.cartSpeed * dt));

        // spawn
        w.spawnIn -= dt;
        w.shinyIn -= dt;
        if (w.spawnIn <= 0) {
          w.spawnIn = T.spawnEvery;
          const caught = hudRef.current.caught;
          const falling = (id) => w.items.filter((it) => it.kind === id).length;
          const openNeeds = NEEDS.filter((n) => caught[n.id] + falling(n.id) < n.need);
          let kind;
          if (w.shinyIn <= 0 && Math.random() < 0.5) { kind = 'sneakers'; w.shinyIn = T.shinyCooldown; }
          else if (!openNeeds.length || Math.random() < T.wantChance) kind = WANTS.filter((x) => !x.shiny)[Math.floor(Math.random() * 3)].id;
          else kind = openNeeds[Math.floor(Math.random() * openNeeds.length)].id;
          let x;
          do { x = 8 + Math.random() * (W - ITEM - 16); } while (Math.abs(x - w.lastX) < 90);
          w.lastX = x;
          w.items.push({ id: w.nextId++, kind, x, y: -ITEM, speed: ITEM_BY_ID[kind].shiny ? T.shinySpeed : T.fallSpeed * (0.9 + Math.random() * 0.25) });
        }

        // move + collide
        w.items = w.items.filter((it) => {
          it.y += it.speed * dt;
          const cx = it.x + ITEM / 2;
          if (it.y + ITEM - 10 >= CART_Y && it.y + ITEM - 10 <= CART_Y + 26 && cx > w.cartX + 4 && cx < w.cartX + CART_W - 4) {
            catchItem(it);
            return false;
          }
          return it.y < H;
        });
        w.pops = w.pops.filter((p) => (p.ttl -= dt) > 0);
      }
      setFrame((f) => (f + 1) % 1e6);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [catchItem, end]);

  // Keyboard: arrows / A-D steer, Escape or P pauses
  useEffect(() => {
    const down = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') { world.current.dir = -1; e.preventDefault(); }
      else if (e.key === 'ArrowRight' || e.key === 'd') { world.current.dir = 1; e.preventDefault(); }
      else if ((e.key === 'Escape' || e.key === 'p') && !e.repeat) setPaused((p) => !p);
    };
    const up = (e) => {
      if ((e.key === 'ArrowLeft' || e.key === 'a') && world.current.dir === -1) world.current.dir = 0;
      if ((e.key === 'ArrowRight' || e.key === 'd') && world.current.dir === 1) world.current.dir = 0;
    };
    const hide = () => { if (document.hidden) setPaused(true); };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    document.addEventListener('visibilitychange', hide);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); document.removeEventListener('visibilitychange', hide); };
  }, []);

  // Pointer: slide to steer (the stage is CSS-scaled, so convert client px to play-area px)
  const follow = (e) => {
    if (e.pointerType !== 'mouse' && e.buttons === 0) return;
    const r = areaRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W - CART_W / 2;
    world.current.cartX = Math.max(0, Math.min(W - CART_W, x));
  };
  const hold = (dir) => ({
    onPointerDown: (e) => { e.preventDefault(); world.current.dir = dir; },
    onPointerUp: () => { world.current.dir = 0; },
    onPointerLeave: () => { world.current.dir = 0; },
    onPointerCancel: () => { world.current.dir = 0; },
  });

  const w = world.current;
  const bagItems = [
    ...NEEDS.filter((n) => hud.caught[n.id]).map((n) => ({ label: n.name, count: hud.caught[n.id] })),
    ...WANTS.map((x) => ({ label: x.name, count: hud.wants.filter((id) => id === x.id).length, want: true })).filter((x) => x.count),
  ];
  const gotNeeds = NEEDS.reduce((n, it) => n + Math.min(hud.caught[it.id], it.need), 0);

  return (
    <section className="absolute inset-0 overflow-hidden" aria-label="Catch the Needs">
      <SkyFrame roadTop={482} />
      <h2 className="absolute left-7 top-5 font-display text-[16px] font-bold text-town-ink">Chapter 1 · Needs vs Wants</h2>
      <BagButton wallet={budget - hud.spent} items={bagItems} className="right-6 top-3.5" />

      <TownCard className="absolute left-6 top-[66px] h-[408px] w-[912px] px-5 pt-3.5">
        <div className="flex gap-3">
          <StatPill tone="mint">Timer: {mmss(w.time)}</StatPill>
          <StatPill tone="butter">Target Items: {gotNeeds}/{NEED_TOTAL}</StatPill>
          <StatPill tone="mint">Budget: ₱{budget - hud.spent}</StatPill>
          <StatPill tone="blue">Score: {hud.score}</StatPill>
        </div>

        <div className="mt-2.5 flex items-center gap-2.5">
          <span className="mr-1 font-body text-[13px] font-extrabold uppercase text-town-ink">Shopping list:</span>
          {NEEDS.map((n) => {
            const got = Math.min(hud.caught[n.id], n.need);
            const done = got >= n.need;
            return (
              <span
                key={n.id}
                className={`flex h-7 min-w-[96px] items-center justify-center gap-1 rounded-full border-2 px-3 font-body text-[13px] font-extrabold ${done ? 'border-town-teal bg-town-teal text-white' : 'border-town-ink/40 bg-white text-town-ink'}`}
              >
                {done ? <><Icon.check className="h-3.5 w-3.5" />{n.name}</> : `${got}/${n.need} ${n.name}`}
              </span>
            );
          })}
        </div>

        {/* Play area */}
        <div
          ref={areaRef}
          onPointerMove={follow}
          onPointerDown={follow}
          className="relative mt-3 h-[252px] w-[866px] touch-none select-none overflow-hidden rounded-[18px] border-2 border-[#D3E6F3] bg-town-field"
        >
          {w.items.map((it) => (
            <div key={it.id} className="absolute flex w-[72px] flex-col items-center" style={{ transform: `translate(${it.x}px, ${it.y}px)` }}>
              <span aria-hidden className="mb-0.5 flex gap-1 opacity-40">{[0, 1, 2].map((k) => <i key={k} className="h-3 w-0.5 rounded bg-town-ink" />)}</span>
              <ItemArt id={it.kind} className={ITEM_BY_ID[it.kind].shiny ? 'h-[66px] w-[66px] drop-shadow-[0_0_8px_rgba(249,200,70,.9)]' : 'h-[56px] w-[56px]'} />
              <span className="-mt-0.5 rounded-full border border-town-teal bg-white px-2 font-body text-[10px] font-extrabold leading-4 text-town-ink">{ITEM_BY_ID[it.kind].name}</span>
            </div>
          ))}

          <div className="absolute flex flex-col items-center" style={{ transform: `translateX(${w.cartX}px)`, top: CART_Y - 22, width: CART_W }}>
            <span className={`mb-1 h-[18px] rounded-full border-2 border-town-ink/60 bg-town-orange px-2.5 font-body text-[11px] font-extrabold leading-[14px] text-town-ink ${hud.last ? '' : 'invisible'}`}>{hud.last || '-'}</span>
            <Cart className="h-[64px] w-[120px]" />
          </div>

          {w.pops.map((p) => (
            <span key={p.id} aria-hidden className={`absolute font-display text-[20px] font-extrabold motion-safe:animate-rise ${p.good ? 'text-town-status-green' : 'text-vn-alert'}`} style={{ left: p.x - 24, top: CART_Y - 46 }}>
              {p.text}
            </span>
          ))}

          <button type="button" aria-label="Move cart left" {...hold(-1)} className="absolute bottom-3 left-3 grid h-9 w-12 touch-none place-items-center rounded-xl bg-town-orange text-town-ink shadow-btn active:translate-y-0.5 active:shadow-btn-press focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-town-ink">
            <Icon.left className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Move cart right" {...hold(1)} className="absolute bottom-3 right-3 grid h-9 w-12 touch-none place-items-center rounded-xl bg-town-orange text-town-ink shadow-btn active:translate-y-0.5 active:shadow-btn-press focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-town-ink">
            <Icon.right className="h-4 w-4" />
          </button>
        </div>

        <p className="mx-auto mt-3 w-[230px] rounded-full border-2 border-town-teal bg-white py-0.5 text-center font-body text-[13px] font-bold text-town-ink">
          Slide to catch or dodge
        </p>
      </TownCard>

      <p className="sr-only" aria-live="polite">{announce}</p>

      {/* Road-strip controls */}
      <div className="absolute bottom-2 right-6 flex gap-3.5">
        <Pill tone="orange" className="h-[38px] min-w-[110px] text-[20px] font-extrabold" onClick={() => setPaused((p) => !p)}>
          {paused ? 'Resume' : 'Pause'}
        </Pill>
        <Pill tone="coral" className="h-[38px] min-w-[110px] text-[20px] font-extrabold" onClick={onExit}>Exit</Pill>
      </div>

      {paused && (
        <div className="absolute inset-0 z-40 grid place-items-center bg-town-ink/35 motion-safe:animate-fade" role="dialog" aria-modal="true" aria-label="Paused">
          <TownCard className="flex w-[340px] flex-col items-center gap-4 px-8 py-7 text-center">
            <h2 className="font-display text-[32px] font-extrabold leading-none text-town-ink">Paused</h2>
            <p className="font-body text-[14px] font-semibold text-town-muted">Take a breath. Your cart will wait.</p>
            <div className="flex gap-3">
              <Pill tone="orange" autoFocus className="h-[40px] min-w-[120px] text-[18px] font-extrabold" onClick={() => setPaused(false)}>Resume</Pill>
              <Pill tone="coral" className="h-[40px] min-w-[120px] text-[18px] font-extrabold" onClick={onExit}>Exit</Pill>
            </div>
          </TownCard>
        </div>
      )}
    </section>
  );
}
