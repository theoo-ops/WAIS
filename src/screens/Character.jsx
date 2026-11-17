import { useState } from 'react';
import { AVATARS } from '../data/game.js';
import { Avatar } from '../components/Characters.jsx';
import { Button, Logo, Panel, Scene } from '../components/ui.jsx';

export default function Character({ initial, onConfirm }) {
  const [avatar, setAvatar] = useState(initial.avatar);
  const [name, setName] = useState(initial.name);
  return (
    <Scene>
      <div className="absolute inset-x-0 top-5 z-10 flex justify-center"><Logo /></div>
      <div className="absolute inset-x-0 top-16 flex justify-center">
        <Panel className="w-[640px] pt-14 text-center">
          <h2 className="text-4xl font-bold">Create Your Character</h2>
          <p className="mt-1">Pick who you will be in Savvy Town</p>
          <div className="mt-4 grid grid-cols-2 gap-4" role="radiogroup" aria-label="Character">
            {AVATARS.map((a) => (
              <button
                key={a.id}
                role="radio"
                aria-checked={avatar === a.id}
                onClick={() => setAvatar(a.id)}
                className={`flex touch-manipulation flex-col items-center gap-1 rounded-2xl border-4 py-3 transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:outline focus-visible:outline-4 focus-visible:outline-wais-ink ${avatar === a.id ? 'border-wais-teal bg-wais-teal/10' : 'border-wais-teal/40'}`}
              >
                <Avatar kind={a.id} />
                <span className="text-sm font-semibold">{a.label}</span>
              </button>
            ))}
          </div>
          <label>
            <span className="sr-only">Your name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={14}
              placeholder="Enter your name"
              autoComplete="nickname"
              className="mx-auto mt-4 block h-11 w-80 rounded-xl border-2 border-wais-amber bg-wais-cream px-4 text-center focus-visible:outline focus-visible:outline-4 focus-visible:outline-wais-ink"
            />
          </label>
          <Button tone="amber" className="mt-4 w-44" disabled={!name.trim()} onClick={() => onConfirm({ name: name.trim(), avatar })}>CONFIRM</Button>
        </Panel>
      </div>
    </Scene>
  );
}
