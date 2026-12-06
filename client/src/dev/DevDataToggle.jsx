/* DEV ONLY: the /break-ui "Demo data / Worst case" switch. Plain chrome, fixed bottom-center, outside the stage. */
import { NAMES, SCENES, SCREENS } from './worstCase.js';

const go = (patch) => {
  const p = new URLSearchParams(location.search);
  Object.entries(patch).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
  location.search = p.toString();
};

function Seg({ label, options, value, onPick }) {
  return (
    <div style={{ display: 'flex', gap: 2, padding: 2, background: '#e5e7eb', borderRadius: 8, alignItems: 'center' }}>
      <span style={{ padding: '0 6px', color: '#6b7280' }}>{label}</span>
      {options.map((o) => (
        <button key={o} type="button" onClick={() => onPick(o)}
          style={{ font: 'inherit', border: 0, borderRadius: 6, padding: '3px 7px', cursor: 'pointer', background: value === o ? '#fff' : 'transparent', boxShadow: value === o ? '0 1px 2px rgba(0,0,0,.15)' : 'none' }}>
          {o}
        </button>
      ))}
    </div>
  );
}

export default function DevDataToggle() {
  const p = new URLSearchParams(location.search);
  return (
    <div style={{ position: 'fixed', bottom: 8, left: '50%', transform: 'translateX(-50%)', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center', font: '11px system-ui, sans-serif' }}>
      <Seg label="data" options={Object.keys(NAMES)} value={p.get('data')} onPick={(data) => go({ data })} />
      <Seg label="screen" options={SCREENS} value={p.get('screen') ?? 'map'} onPick={(screen) => go({ screen })} />
      <div style={{ display: 'flex', gap: 4 }}>
        <Seg label="map" options={SCENES} value={p.get('scene') ?? 'done'} onPick={(scene) => go({ scene, screen: 'map' })} />
        <Seg label="sync" options={['none', 'offline', 'error']} value={p.get('sync') ?? 'none'} onPick={(s) => go({ sync: s === 'none' ? '' : s })} />
        <Seg label="legacy" options={['off', 'on']} value={p.get('legacy') ? 'on' : 'off'} onPick={(l) => go({ legacy: l === 'on' ? '1' : '', screen: l === 'on' ? 'start' : p.get('screen') })} />
      </div>
    </div>
  );
}
