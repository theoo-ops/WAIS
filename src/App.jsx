import { useEffect, useState } from 'react';
import { CATCH_HOWTO, EMPTY_CAUGHT, explainRun, rateRun, xpForStars } from './data/chapter1.js';
import { Scene, Stage } from './components/ui.jsx';
import { EdgeScene } from './components/SkyFrame.jsx';
import Start from './screens/Start.jsx';
import HowToPlay from './screens/HowToPlay.jsx';
import Character from './screens/Character.jsx';
import Prologue from './screens/Prologue.jsx';
import Kitchen from './screens/ch1/Kitchen.jsx';
import TownMap from './screens/ch1/TownMap.jsx';
import CatchGame from './screens/ch1/CatchGame.jsx';
import Result from './screens/ch1/Result.jsx';
import HomeIntro from './screens/ch2/HomeIntro.jsx';
import Budget from './screens/ch2/Budget.jsx';
import Week from './screens/ch2/Week.jsx';
import { EMPTY_ENVELOPES, WEEK_HOWTO, explainWeek, rateWeek, xpForWeek } from './data/chapter2.js';
import CafeStory from './screens/ch3/CafeStory.jsx';
import EmailInspect from './screens/ch3/EmailInspect.jsx';
import LinkCheck from './screens/ch3/LinkCheck.jsx';
import Trace from './screens/ch3/Trace.jsx';
import { PHISH_HOWTO, explainCafe, rateCafe, xpForCafe } from './data/chapter3.js';

const KEY = 'wais-save-v1';
const TOWN_SCREENS = ['start', 'howto', 'character'];
const BLANK = {
  player: { name: '', avatar: null },
  xp: 0,
  wallet: 500, // ₱500 job advance from the prologue
  stars: {},
  caught: EMPTY_CAUGHT, // last shopping trip, shown in the Bag
  wants: [],
  badges: [],
  unlocked: ['grocery'],
  completed: [],
  tripBudget: null, // wallet before the first grocery trip; replays reuse it so the trip is only paid for once
  weekBudget: null, // wallet before the first week plan; same idea for Chapter 2
  envelopes: EMPTY_ENVELOPES,
  villain: null, // set to 'Mr. Phish' after Chapter 3
};

const PLAYABLE = ['grocery', 'home', 'cafe'];
const add = (list, id) => (list.includes(id) ? list : [...list, id]);
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

/** Older saves predate `completed` and unlocked Town Hall after Chapter 1; map them onto the new progression. */
function migrate(saved) {
  const g = { ...BLANK, ...saved };
  if (!saved.completed) {
    const done = Boolean(saved.stars?.grocery);
    g.completed = done ? ['grocery'] : [];
    g.unlocked = done ? ['grocery', 'home'] : ['grocery'];
  }
  return g;
}

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved ? migrate(saved) : null;
  } catch { return null; }
};

export default function App() {
  const [screen, setScreen] = useState('start');
  const [game, setGame] = useState(() => load() || BLANK);
  const [budget, setBudget] = useState(game.wallet); // wallet when the shopping trip started, so Retry starts fresh
  const [result, setResult] = useState(null);
  const [round, setRound] = useState(0); // remounts a mini-game on Retry
  const [allowance, setAllowance] = useState(0);
  const [weekStart, setWeekStart] = useState(EMPTY_ENVELOPES);
  const [flags, setFlags] = useState([]);
  const [links, setLinks] = useState([]);
  const [celebrate, setCelebrate] = useState(null); // place id just unlocked, for the map's unlock moment

  useEffect(() => {
    try { if (game.player.name) localStorage.setItem(KEY, JSON.stringify(game)); } catch { /* storage unavailable */ }
  }, [game]);

  function finishGrocery(run) {
    const { allNeeds, stars } = rateRun(run);
    const wallet = budget - run.spent;
    const xpGain = Math.max(0, xpForStars(stars) - xpForStars(game.stars.grocery || 0));
    const badge = allNeeds && run.wants.length === 0 ? 'Smart Saver' : null;
    const unlocked = allNeeds ? 'Home' : null;
    setGame((g) => ({
      ...g,
      wallet,
      tripBudget: budget,
      xp: g.xp + xpGain,
      stars: { ...g.stars, grocery: Math.max(g.stars.grocery || 0, stars) },
      caught: run.caught,
      wants: run.wants,
      badges: badge && !g.badges.includes(badge) ? [...g.badges, badge] : g.badges,
      completed: allNeeds ? add(g.completed, 'grocery') : g.completed,
      unlocked: allNeeds ? add(g.unlocked, 'home') : g.unlocked,
    }));
    setResult({
      retry: 'catch',
      unlockId: allNeeds ? 'home' : null,
      title: allNeeds ? 'Task Completed!' : "Time's Up!",
      stars, xpGain, wallet, badge, unlocked,
      explanation: explainRun({ ...run, allNeeds, wallet }),
    });
    setScreen('result');
  }

  function finishWeek(run) {
    const rating = rateWeek(run);
    const wallet = sum(run.end);
    const xpGain = Math.max(0, xpForWeek(rating.stars) - xpForWeek(game.stars.home || 0));
    const badge = 'Budget Master';
    setGame((g) => ({
      ...g,
      wallet,
      weekBudget: allowance,
      envelopes: run.end,
      xp: g.xp + xpGain,
      stars: { ...g.stars, home: Math.max(g.stars.home || 0, rating.stars) },
      badges: add(g.badges, badge),
      completed: add(g.completed, 'home'),
      unlocked: add(g.unlocked, 'cafe'),
    }));
    setResult({
      retry: 'budget',
      unlockId: 'cafe',
      title: 'Task Completed!',
      stars: rating.stars, xpGain, wallet, badge, unlocked: 'Internet Cafe',
      explanation: explainWeek(rating),
    });
    setScreen('result');
  }

  function finishCafe() {
    const run = { flags, links };
    const { stars } = rateCafe(run);
    const xpGain = Math.max(0, xpForCafe(stars) - xpForCafe(game.stars.cafe || 0));
    const badge = 'Phish Spotter';
    setGame((g) => ({
      ...g,
      xp: g.xp + xpGain,
      stars: { ...g.stars, cafe: Math.max(g.stars.cafe || 0, stars) },
      badges: add(g.badges, badge),
      villain: 'Mr. Phish',
      completed: add(g.completed, 'cafe'),
      unlocked: add(g.unlocked, 'mall'),
    }));
    setResult({
      retry: 'email',
      unlockId: 'mall',
      title: 'Task Completed!',
      stars, xpGain, wallet: game.wallet, badge, unlocked: 'Mall',
      explanation: explainCafe(run),
    });
    setScreen('result');
  }

  function visit(id) {
    if (id === 'grocery') { setBudget(game.tripBudget ?? game.wallet); setScreen('catchHowto'); }
    if (id === 'home') { setAllowance(game.weekBudget ?? game.wallet); setScreen('home'); }
    if (id === 'cafe') setScreen('cafeStory');
  }

  const screens = {
    start: <Start canContinue={Boolean(game.player.name)} onStart={() => { setGame(BLANK); setScreen('character'); }} onContinue={() => setScreen('map')} onHowTo={() => setScreen('howto')} />,
    howto: <HowToPlay onBack={() => setScreen('start')} />,
    character: <Character initial={game.player} onConfirm={(player) => { setGame((g) => ({ ...g, player })); setScreen('prologue'); }} />,
    prologue: <Prologue player={game.player} onDone={() => setScreen('kitchen')} />,
    kitchen: <Kitchen onDone={() => setScreen('map')} />,
    map: <TownMap game={game} playable={PLAYABLE} onVisit={visit} celebrate={celebrate} onCelebrated={() => setCelebrate(null)} />,
    catchHowto: (
      <EdgeScene>
        <HowToPlay {...CATCH_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('catch')} />
      </EdgeScene>
    ),
    catch: <CatchGame key={round} budget={budget} onFinish={finishGrocery} onExit={() => setScreen('map')} />,
    home: <HomeIntro wallet={allowance} onDone={() => setScreen('weekHowto')} />,
    weekHowto: (
      <EdgeScene>
        <HowToPlay {...WEEK_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('budget')} />
      </EdgeScene>
    ),
    budget: <Budget key={round} allowance={allowance} onSubmit={(env) => { setWeekStart(env); setScreen('week'); }} onExit={() => setScreen('map')} />,
    week: <Week start={weekStart} onFinish={finishWeek} onExit={() => setScreen('map')} />,
    cafeStory: <CafeStory onDone={() => setScreen('phishHowto')} />,
    phishHowto: (
      <EdgeScene>
        <HowToPlay {...PHISH_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('email')} />
      </EdgeScene>
    ),
    email: <EmailInspect key={round} wallet={game.wallet} onDone={(found) => { setFlags(found); setScreen('links'); }} onExit={() => setScreen('map')} />,
    links: <LinkCheck key={round} wallet={game.wallet} onDone={(r) => { setLinks(r); setScreen('trace'); }} onExit={() => setScreen('map')} />,
    trace: <Trace onDone={finishCafe} />,
    result: result && <Result result={result} onRetry={() => { setRound((r) => r + 1); setScreen(result.retry); }} onContinue={() => { setCelebrate(result.unlockId); setScreen('map'); }} />,
  };

  // Title, How to Play and Character share one Scene, so the sky and clouds stay put while the foreground fades between screens.
  if (TOWN_SCREENS.includes(screen)) {
    return (
      <Stage>
        <Scene>
          <div key={screen} className="absolute inset-0 motion-safe:animate-screen">{screens[screen]}</div>
        </Scene>
      </Stage>
    );
  }
  return (
    <Stage>
      <div key={screen} className="absolute inset-0 motion-safe:animate-fade">{screens[screen]}</div>
    </Stage>
  );
}
