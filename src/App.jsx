import { useEffect, useState } from 'react';
import { TASK_ID } from './data/game.js';
import { Stage } from './components/ui.jsx';
import Start from './screens/Start.jsx';
import Character from './screens/Character.jsx';
import Cutscene from './screens/Cutscene.jsx';
import Dashboard from './screens/Dashboard.jsx';
import Task from './screens/Task.jsx';
import Feedback from './screens/Feedback.jsx';

const KEY = 'wais-save-v1';
const BLANK = { player: { name: '', avatar: 'boy' }, xp: 0, wallet: 200, stars: {} };

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
};

export default function App() {
  const [screen, setScreen] = useState('start');
  const [game, setGame] = useState(() => load() || BLANK);
  const [result, setResult] = useState(null);

  useEffect(() => {
    try { if (game.player.name) localStorage.setItem(KEY, JSON.stringify(game)); } catch { /* storage unavailable */ }
  }, [game]);

  function finish(r) {
    setResult(r);
    setGame((g) => {
      const prev = g.stars[TASK_ID] || 0;
      const reward = prev ? 0 : r.xp; // rewards only on the first clear
      return { ...g, stars: { ...g.stars, [TASK_ID]: Math.max(prev, r.stars) }, xp: g.xp + reward, wallet: g.wallet + reward };
    });
    setScreen('feedback');
  }

  const screens = {
    start: <Start canContinue={Boolean(game.player.name)} onStart={() => { setGame(BLANK); setScreen('character'); }} onContinue={() => setScreen('dashboard')} />,
    character: <Character initial={game.player} onConfirm={(player) => { setGame((g) => ({ ...g, player })); setScreen('cutscene'); }} />,
    cutscene: <Cutscene onDone={() => setScreen('dashboard')} />,
    dashboard: <Dashboard game={game} onTask={() => setScreen('task')} />,
    task: <Task onFinish={finish} onExit={() => setScreen('dashboard')} />,
    feedback: result && <Feedback result={result} wallet={game.wallet} onRetry={() => setScreen('task')} onContinue={() => setScreen('dashboard')} />,
  };
  return <Stage>{screens[screen]}</Stage>;
}
