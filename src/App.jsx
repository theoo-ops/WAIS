import { useEffect, useState } from 'react';
import { CATCH_HOWTO, CATCH_NOTE, CATCH_RULES, EMPTY_CAUGHT, explainRun, rateRun, xpForStars } from './data/chapter1.js';
import BeforeStart from './components/BeforeStart.jsx';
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
import { EMPTY_ENVELOPES, WEEK_HOWTO, WEEK_NOTE, WEEK_RULES, explainWeek, rateWeek, xpForWeek } from './data/chapter2.js';
import CafeStory from './screens/ch3/CafeStory.jsx';
import EmailInspect from './screens/ch3/EmailInspect.jsx';
import LinkCheck from './screens/ch3/LinkCheck.jsx';
import Trace from './screens/ch3/Trace.jsx';
import { CAFE_NOTE, CAFE_RULES, PHISH_HOWTO, explainCafe, rateCafe, xpForCafe } from './data/chapter3.js';
import RoomStory from './screens/ch4/RoomStory.jsx';
import Shops from './screens/ch4/Shops.jsx';
import SellerChat from './screens/ch4/SellerChat.jsx';
import DealScene from './screens/ch4/DealScene.jsx';
import BankScene from './screens/ch5/BankScene.jsx';
import Saving from './screens/ch5/Saving.jsx';
import Security from './screens/ch5/Security.jsx';
import { BANK_BADGE, BANK_HOWTO, BANK_NOTE, BANK_RULES, BANK_XP, EXPLAIN_BANK, RULES_LINE, WELCOME_LINE, rateBank } from './data/chapter5.js';
import Office from './screens/ch6/Office.jsx';
import { Celebrate, FinaleStory } from './screens/finale/FinaleStory.jsx';
import { Certificate, FinalStats } from './screens/finale/FinalScreens.jsx';
import { playerName } from './data/finale.js';
import Payslip from './screens/ch6/Payslip.jsx';
import { EXPLAIN_PAYSLIP, OFFICE_LINE, PAYSLIP_BADGES, PAYSLIP_HOWTO, PAYSLIP_RULES, PAYSLIP_XP, ratePayslip } from './data/chapter6.js';
import { EXPLAIN_SAFE, EXPLAIN_SCAMMED, INTRO_BEATS, MALL_BADGE, MALL_XP, SAFE_BEATS, SCAMMED_BEATS, SHOP_HOWTO, SHOP_RULES } from './data/chapter4.js';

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
  brokeSeen: false, // the out-of-money map event (three 1-star results) has been shown and dismissed
  lastPlayed: null, // ms timestamp, stamped on every save and when the page closes
};

/** Away this long, a returning player is greeted on the map with "Hey, where did you go? Come back and play!". */
const AWAY_MS = 24 * 60 * 60 * 1000;

const PLAYABLE = ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'];
const add = (list, id) => (list.includes(id) ? list : [...list, id]);
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
/** The out-of-money map event shows once the player has three mini-game results of exactly 1 star, until dismissed. */
const isBroke = (g) => !g.brokeSeen && Object.values(g.stars || {}).filter((s) => s === 1).length >= 3;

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
  // decided once, from the save as it was loaded: a player returning after a day or more gets the peek-in on the map
  const [welcomeBack, setWelcomeBack] = useState(() => Boolean(game.player.name && game.lastPlayed && Date.now() - game.lastPlayed >= AWAY_MS));
  const [budget, setBudget] = useState(game.wallet); // wallet when the shopping trip started, so Retry starts fresh
  const [result, setResult] = useState(null);
  const [round, setRound] = useState(0); // remounts a mini-game on Retry
  const [allowance, setAllowance] = useState(0);
  const [weekStart, setWeekStart] = useState(EMPTY_ENVELOPES);
  const [flags, setFlags] = useState([]);
  const [links, setLinks] = useState([]);
  const [celebrate, setCelebrate] = useState(null); // place id just unlocked, for the map's unlock moment
  const [shop, setShop] = useState(null); // Chapter 4: 'A' (scam) or 'B' (safe)
  const [bankRun, setBankRun] = useState({ goalFirstTry: false, securityFirstTry: false }); // Chapter 5

  useEffect(() => {
    try { if (game.player.name) localStorage.setItem(KEY, JSON.stringify({ ...game, lastPlayed: Date.now() })); } catch { /* storage unavailable */ }
  }, [game]);

  // also stamp the time the player leaves, so a long session without saves still counts from its end
  useEffect(() => {
    const stamp = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        if (saved) localStorage.setItem(KEY, JSON.stringify({ ...saved, lastPlayed: Date.now() }));
      } catch { /* storage unavailable */ }
    };
    addEventListener('pagehide', stamp);
    return () => removeEventListener('pagehide', stamp);
  }, []);

  function finishGrocery(run) {
    const { allNeeds, stars } = rateRun(run);
    const wallet = budget - run.spent;
    const xpGain = Math.max(0, xpForStars(stars) - xpForStars(game.stars.grocery || 0));
    const badge = allNeeds && run.wants.length === 0 ? 'Smart Shopper' : null;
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
      retryOnly: stars ===0,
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

  /** Chapter 4, Shop A: the seller vanished. No rewards; Retry goes back to the shops. */
  function finishScammed() {
    setResult({
      retry: 'shops',
      retryOnly: true,
      unlockId: null,
      title: 'Try Again!',
      stars: 0, xpGain: 0, wallet: game.wallet, badge: null, unlocked: null,
      explanation: EXPLAIN_SCAMMED,
    });
    setScreen('result');
  }

  /** Chapter 4, Shop B: paid safely. Completes the Mall and unlocks the Bank. */
  function finishSafe() {
    const xpGain = game.completed.includes('mall') ? 0 : MALL_XP;
    setGame((g) => ({
      ...g,
      xp: g.xp + xpGain,
      stars: { ...g.stars, mall: 3 },
      badges: add(g.badges, MALL_BADGE),
      completed: add(g.completed, 'mall'),
      unlocked: add(g.unlocked, 'bank'),
    }));
    setResult({
      retry: 'shops',
      unlockId: 'bank',
      title: 'Task Completed!',
      stars: 3, xpGain, wallet: game.wallet, badge: MALL_BADGE, unlocked: 'Bank',
      explanation: EXPLAIN_SAFE,
    });
    setScreen('result');
  }

  /** Chapter 5: after Saving, Security and the Bank Rules reminder. Completes the Bank and unlocks Town Hall. */
  function finishBank() {
    const stars = rateBank(bankRun);
    const xpGain = game.completed.includes('bank') ? 0 : BANK_XP;
    setGame((g) => ({
      ...g,
      xp: g.xp + xpGain,
      stars: { ...g.stars, bank: Math.max(g.stars.bank || 0, stars) },
      badges: add(add(g.badges, BANK_BADGE), 'Secure Account'),
      completed: add(g.completed, 'bank'),
      unlocked: add(g.unlocked, 'townhall'),
    }));
    setResult({
      retry: 'saving',
      unlockId: 'townhall',
      title: 'Task Completed!',
      stars, xpGain, wallet: game.wallet, badge: BANK_BADGE, unlocked: 'Town Hall',
      explanation: EXPLAIN_BANK,
    });
    setScreen('result');
  }

  /** Chapter 6: payslip matched and the take-home quiz answered. Completes Town Hall (the last stop). */
  function finishPayslip({ mistakes }) {
    const stars = ratePayslip(mistakes);
    const xpGain = game.completed.includes('townhall') ? 0 : PAYSLIP_XP;
    const [badge, badge2] = PAYSLIP_BADGES;
    setGame((g) => ({
      ...g,
      xp: g.xp + xpGain,
      stars: { ...g.stars, townhall: Math.max(g.stars.townhall || 0, stars) },
      badges: add(add(g.badges, badge), badge2),
      completed: add(g.completed, 'townhall'),
    }));
    setResult({
      retry: 'payslip',
      unlockId: null,
      title: 'Task Completed!',
      stars, xpGain, wallet: game.wallet, badge, badge2, unlocked: null,
      explanation: EXPLAIN_PAYSLIP,
    });
    setScreen('result');
  }

  function visit(id) {
    if (id === 'grocery') { setBudget(game.tripBudget ?? game.wallet); setScreen('catchHowto'); }
    if (id === 'home') { setAllowance(game.weekBudget ?? game.wallet); setScreen('home'); }
    if (id === 'cafe') setScreen('cafeStory');
    if (id === 'mall') setScreen('mallIntro');
    if (id === 'bank') setScreen('bankIntro');
    if (id === 'townhall') setScreen('office');
  }

  const screens = {
    start: <Start canContinue={Boolean(game.player.name)} onStart={() => { setGame(BLANK); setWelcomeBack(false); setScreen('character'); }} onContinue={() => setScreen('map')} onHowTo={() => setScreen('howto')} />,
    howto: <HowToPlay onBack={() => setScreen('start')} />,
    character: <Character initial={game.player} onConfirm={(player) => { setGame((g) => ({ ...g, player })); setScreen('prologue'); }} />,
    prologue: <Prologue player={game.player} onDone={() => setScreen('kitchen')} />,
    kitchen: <Kitchen onDone={() => setScreen('map')} />,
    map: <TownMap game={game} playable={PLAYABLE} onVisit={visit} celebrate={celebrate} onCelebrated={() => setCelebrate(null)} onFinale={() => setScreen('finale')} broke={isBroke(game)} onBrokeSeen={() => setGame((g) => ({ ...g, brokeSeen: true }))} welcome={welcomeBack} onWelcomed={() => setWelcomeBack(false)} />,
    finale: <FinaleStory player={game.player.avatar} name={playerName(game.player)} onDone={() => setScreen('celebrate')} />,
    celebrate: <Celebrate player={game.player.avatar} name={playerName(game.player)} onDone={() => setScreen('finalStats')} />,
    finalStats: <FinalStats game={game} onContinue={() => setScreen('certificate')} />,
    certificate: <Certificate game={game} onPlayAgain={() => { setGame(BLANK); setScreen('character'); }} onMenu={() => setScreen('start')} />,
    catchHowto: (
      <EdgeScene>
        <HowToPlay {...CATCH_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('catch')} />
      </EdgeScene>
    ),
    catch: <BeforeStart key={round} rules={CATCH_RULES} note={CATCH_NOTE}>{(ready) => <CatchGame key={round} hold={!ready} budget={budget} onFinish={finishGrocery} onExit={() => setScreen('map')} />}</BeforeStart>,
    home: <HomeIntro wallet={allowance} onDone={() => setScreen('weekHowto')} />,
    weekHowto: (
      <EdgeScene>
        <HowToPlay {...WEEK_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('budget')} />
      </EdgeScene>
    ),
    budget: <BeforeStart key={round} rules={WEEK_RULES} note={WEEK_NOTE}>{() => <Budget key={round} allowance={allowance} onSubmit={(env) => { setWeekStart(env); setScreen('week'); }} onExit={() => setScreen('map')} />}</BeforeStart>,
    week: <Week start={weekStart} onFinish={finishWeek} onExit={() => setScreen('map')} />,
    cafeStory: <CafeStory onDone={() => setScreen('phishHowto')} />,
    phishHowto: (
      <EdgeScene>
        <HowToPlay {...PHISH_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('email')} />
      </EdgeScene>
    ),
    email: <BeforeStart key={round} rules={CAFE_RULES} note={CAFE_NOTE}>{() => <EmailInspect key={round} wallet={game.wallet} onDone={(found) => { setFlags(found); setScreen('links'); }} onExit={() => setScreen('map')} />}</BeforeStart>,
    links: <LinkCheck key={round} wallet={game.wallet} onDone={(r) => { setLinks(r); setScreen('trace'); }} onExit={() => setScreen('map')} />,
    trace: <Trace onDone={finishCafe} />,
    mallIntro: <RoomStory beats={INTRO_BEATS} player={game.player.avatar} label="Chapter 4, too good to be true" onDone={() => setScreen('deal')} />,
    deal: <DealScene player={game.player.avatar} name={playerName(game.player)} onDone={() => setScreen('shopHowto')} />,
    shopHowto: (
      <EdgeScene>
        <HowToPlay {...SHOP_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('shops')} />
      </EdgeScene>
    ),
    shops: <BeforeStart rules={SHOP_RULES}>{() => <Shops wallet={game.wallet} onPick={(id) => { setShop(id); setScreen('chat'); }} onExit={() => setScreen('map')} />}</BeforeStart>,
    chat: shop && <SellerChat key={shop} shop={shop} wallet={game.wallet} name={playerName(game.player)} onPay={() => setScreen(shop === 'A' ? 'scammed' : 'safe')} onWalkAway={() => setScreen('shops')} onExit={() => setScreen('map')} />,
    scammed: <RoomStory beats={SCAMMED_BEATS} label="Your room, the seller vanished" onDone={finishScammed} />,
    office: <Office text={OFFICE_LINE} onDone={() => setScreen('payslipHowto')} />,
    payslipHowto: (
      <EdgeScene>
        <HowToPlay {...PAYSLIP_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('payslip')} />
      </EdgeScene>
    ),
    payslip: <BeforeStart key={round} rules={PAYSLIP_RULES}>{(ready) => <Payslip key={round} hold={!ready} wallet={game.wallet} onDone={finishPayslip} onExit={() => setScreen('map')} />}</BeforeStart>,
    bankIntro: <BankScene kind="welcome" text={WELCOME_LINE} onDone={() => setScreen('bankHowto')} />,
    bankHowto: (
      <EdgeScene plain>
        <HowToPlay {...BANK_HOWTO} actionLabel="Play" size="h-[432px] w-[800px] -translate-y-4" large onBack={() => setScreen('saving')} />
      </EdgeScene>
    ),
    saving: <BeforeStart key={round} rules={BANK_RULES} note={BANK_NOTE}>{() => <Saving key={round} wallet={game.wallet} onDone={(r) => { setBankRun((b) => ({ ...b, ...r })); setScreen('security'); }} onExit={() => setScreen('map')} />}</BeforeStart>,
    security: <Security key={round} wallet={game.wallet} onDone={(r) => { setBankRun((b) => ({ ...b, ...r })); setScreen('bankRules'); }} onExit={() => setScreen('map')} />,
    bankRules: <BankScene kind="rules" text={RULES_LINE} onDone={finishBank} />,
    safe: <RoomStory beats={SAFE_BEATS} label="Your room, nice work" onDone={finishSafe} />,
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
