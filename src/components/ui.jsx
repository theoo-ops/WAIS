import { useEffect, useState } from 'react';

const TONES = {
  teal: 'bg-wais-teal text-white',
  coral: 'bg-[#ff4d6d] text-white',
  amber: 'bg-wais-amber text-wais-ink',
  sun: 'bg-wais-sun text-wais-ink',
};

export function Button({ tone = 'teal', className = '', ...props }) {
  return (
    <button
      className={`h-12 touch-manipulation rounded-full px-6 text-lg font-semibold shadow-[0_3px_0_rgba(0,0,0,.2)] transition-transform duration-150 ease-out active:translate-y-px active:scale-[0.97] disabled:opacity-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-wais-ink ${TONES[tone]} ${className}`}
      {...props}
    />
  );
}

export const Logo = () => (
  <div className="grid h-20 w-20 place-items-center rounded-full border-[5px] border-wais-teal bg-white text-4xl font-bold text-wais-ink shadow-lg">W</div>
);

export function Panel({ className = '', children }) {
  return <div className={`rounded-[28px] border-[5px] border-wais-teal bg-white p-6 shadow-xl motion-safe:animate-pop ${className}`}>{children}</div>;
}

/** Fixed 960x540 (16:9) stage scaled to fit the window, so layouts match the mockup 1:1 */
export function Stage({ children }) {
  const [s, setS] = useState(1);
  useEffect(() => {
    const fit = () => setS(Math.min(innerWidth / 960, innerHeight / 540));
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);
  return (
    <div className="fixed inset-0 overflow-hidden bg-wais-ink">
      <div className="absolute left-1/2 top-1/2 h-[540px] w-[960px] overflow-hidden" style={{ transform: `translate(-50%,-50%) scale(${s})` }}>
        {children}
      </div>
      <div className="fixed inset-0 z-50 hidden place-items-center bg-wais-ink p-8 text-center text-2xl font-semibold text-white portrait:max-md:grid">Rotate your device to play WAIS</div>
    </div>
  );
}

const BLDG = [
  'h-56 w-28 bg-[#f98fa0]', 'h-40 w-32 bg-[#ffc89b]', 'h-52 w-28 bg-[#ffe28a]', 'h-44 w-32 bg-[#b9a2f2]',
  'h-60 w-28 bg-[#f7a8c4]', 'h-36 w-32 bg-[#8fd8c0]', 'h-44 w-28 bg-[#ffb36b]',
];
const WINDOWS = 'bg-[radial-gradient(rgba(255,255,255,.65)_4px,transparent_5px)] bg-[length:22px_26px]';
const TREES = ['left-[96px]', 'left-[470px]', 'left-[900px]'];

const Cloud = ({ className }) => (
  <div aria-hidden className={`absolute h-8 w-28 rounded-full bg-white motion-safe:animate-drift ${className}`}>
    <i className="absolute -top-4 left-5 h-10 w-10 rounded-full bg-white" />
    <i className="absolute -top-6 left-12 h-12 w-12 rounded-full bg-white" />
  </div>
);

/** Shared town backdrop: sun, clouds, buildings, trees, sidewalk, road */
export function Scene({ children }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-wais-sky">
      <div aria-hidden className="absolute left-8 top-6 grid h-28 w-28 place-items-center rounded-full bg-[repeating-conic-gradient(#ffb02e_0_9deg,transparent_9deg_30deg)]">
        <div className="h-20 w-20 rounded-full border-4 border-[#ff9d1a] bg-wais-sun" />
      </div>
      <Cloud className="left-[380px] top-12" />
      <Cloud className="left-[790px] top-16 scale-90" />
      <Cloud className="left-[220px] top-32 scale-75 opacity-90" />
      <div aria-hidden className="absolute inset-x-6 bottom-[104px] flex items-end justify-between">
        {BLDG.map((b) => <div key={b} className={`${b} ${WINDOWS} rounded-t-lg border-t-8 border-black/10`} />)}
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-20 h-6 bg-[#9ea3bd]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-20 bg-[#383d5f]">
        <div className="mt-9 h-1 bg-[repeating-linear-gradient(90deg,#fff_0_30px,transparent_30px_60px)]" />
      </div>
      {TREES.map((t) => (
        <div key={t} aria-hidden className={`absolute bottom-[100px] flex flex-col items-center ${t}`}>
          <i className="h-9 w-9 rounded-full bg-green-500" /><i className="h-5 w-1.5 bg-amber-800" />
        </div>
      ))}
      {children}
    </div>
  );
}
