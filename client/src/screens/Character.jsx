import { useState } from 'react';
import { AVATARS } from '../data/game.js';
import { Avatar } from '../components/Characters.jsx';
import { Badge, Icon, Pill, TownCard, useScreenFocus } from '../components/town.jsx';

/** Screen 3 — Create Your Character. Rendered inside the shared <Scene> by App. */
export default function Character({ initial, onConfirm }) {
  const [avatar, setAvatar] = useState(initial.avatar || null);
  const [name, setName] = useState(initial.name);
  const heading = useScreenFocus();
  const ready = Boolean(avatar && name.trim());

  function submit(e) {
    e.preventDefault();
    if (ready) onConfirm({ name: name.trim().replace(/\s+/g, ' '), avatar });
  }

  return (
    <div className="absolute inset-0 grid place-items-center">
      <TownCard className="flex h-[88%] w-[62%] flex-col items-center justify-center px-8 pb-6 pt-7 text-center">
        <Badge small className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2" />
        <h2 ref={heading} tabIndex={-1} className="font-display text-[28px] font-extrabold leading-tight text-town-ink outline-none">Create Your Character</h2>
        <p className="mt-0.5 font-body text-xs font-semibold text-town-muted">Pick who you will be in Savvy Town</p>

        <form onSubmit={submit} className="mt-4 flex w-full flex-col items-center gap-4">
          <fieldset className="grid w-[80%] grid-cols-2 gap-3.5">
            <legend className="sr-only">Choose a character</legend>
            {AVATARS.map((a) => {
              const on = avatar === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAvatar(a.id)}
                  className={`relative flex touch-manipulation flex-col items-center gap-1.5 rounded-2xl border-2 px-3 pb-2.5 pt-3.5 transition-[transform,box-shadow,border-color,background-color] duration-150 ease-out hover:-translate-y-[3px] hover:shadow-[0_8px_18px_rgba(31,42,68,.10)] active:translate-y-px focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-town-ink motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
                    on
                      ? 'border-town-orange bg-town-orange/25 scale-[1.03] shadow-[0_0_0_1.5px_#F2B15A,0_8px_18px_rgba(242,177,90,.28)] motion-reduce:scale-100'
                      : 'border-town-teal bg-town-mint'
                  }`}
                >
                  <span
                    aria-hidden
                    className={`absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-town-ink bg-town-orange text-town-ink transition-transform duration-200 ease-out ${on ? 'scale-100' : 'scale-0'}`}
                  >
                    <Icon.check className="h-3.5 w-3.5" />
                  </span>
                  <Avatar kind={a.id} />
                  <span className="font-display text-sm font-bold leading-none text-town-ink">{a.label}</span>
                </button>
              );
            })}
          </fieldset>

          <label className="contents">
            <span className="sr-only">Your name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={14}
              placeholder="Enter your name"
              autoComplete="nickname"
              spellCheck={false}
              className="h-[36px] w-[60%] rounded-full border-2 border-town-sidewalk bg-town-cream px-4 text-center font-body font-bold text-town-ink transition-[box-shadow,border-color] duration-150 placeholder:font-semibold placeholder:text-[#A99B82] focus:border-town-teal focus:outline-none focus:ring-[3px] focus:ring-town-teal"
            />
          </label>

          <Pill type="submit" tone="orange" disabled={!ready} className="h-[34px] min-w-[140px] text-sm font-extrabold uppercase tracking-[1px]">
            Confirm
          </Pill>
        </form>
      </TownCard>
    </div>
  );
}