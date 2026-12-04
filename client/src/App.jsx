import { useEffect, useState } from 'react';
import { CATCH_HOWTO, CATCH_NOTE, CATCH_RULES } from './data/chapter1.js';
import * as outcomes from './game/outcomes.js';
import { BLANK, isBroke, migrate } from './game/outcomes.js';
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
import { EMPTY_ENVELOPES, WEEK_HOWTO, WEEK_NOTE, WEEK_RULES } from './data/chapter2.js';
import CafeStory from './screens/ch3/CafeStory.jsx';
import EmailInspect from './screens/ch3/EmailInspect.jsx';
import LinkCheck from './screens/ch3/LinkCheck.jsx';
import Trace from './screens/ch3/Trace.jsx';
import { CAFE_NOTE, CAFE_RULES, PHISH_HOWTO } from './data/chapter3.js';
import RoomStory from './screens/ch4/RoomStory.jsx';
import Shops from './screens/ch4/Shops.jsx';
import SellerChat from './screens/ch4/SellerChat.jsx';
import DealScene from './screens/ch4/DealScene.jsx';
import BankScene from './screens/ch5/BankScene.jsx';
import Saving from './screens/ch5/Saving.jsx';
import Security from './screens/ch5/Security.jsx';
import { BANK_HOWTO, BANK_NOTE, BANK_RULES, RULES_LINE, WELCOME_LINE } from './data/chapter5.js';
import Office from './screens/ch6/Office.jsx';
import { Celebrate, FinaleStory } from './screens/finale/FinaleStory.jsx';
import { Certificate, FinalStats } from './screens/finale/FinalScreens.jsx';
import { playerName } from './data/finale.js';
import Payslip from './screens/ch6/Payslip.jsx';
import { OFFICE_LINE, PAYSLIP_HOWTO, PAYSLIP_RULES } from './data/chapter6.js';
import { INTRO_BEATS, SAFE_BEATS, SCAMMED_BEATS, SHOP_HOWTO, SHOP_RULES } from './data/chapter4.js';

const KEY = 'wais-save-v1';
const TOWN_SCREENS = ['start', 'howto', 'character'];

/** Away this long, a returning player is greeted on the map with "Hey, where did you go? Come back and play!". */
const AWAY_MS = 24 * 60 * 60 * 1000;

const PLAYABLE = ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'];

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

  /** Applies a finish* outcome: save the next game state and show the Result screen. */
  function show({ game: next, result: r }) {
    setGame(next);
    setResult(r);
    setScreen('result');
  }
  const finishGrocery = (run) => show(outcomes.finishGrocery(game, run, budget));
  const finishWeek = (run) => show(outcomes.finishWeek(game, run, allowance));
  const finishCafe = () => show(outcomes.finishCafe(game, { flags, links }));
  /** Chapter 4, Shop A: the seller vanished. No rewards; Retry goes back to the shops. */
  const finishScammed = () => show(outcomes.finishScammed(game));
  /** Chapter 4, Shop B: paid safely. Completes the Mall and unlocks the Bank. */
  const finishSafe = () => show(outcomes.finishSafe(game));
  /** Chapter 5: after Saving, Security and the Bank Rules reminder. Completes the Bank and unlocks Town Hall. */
  const finishBank = () => show(outcomes.finishBank(game, bankRun));
  /** Chapter 6: payslip matched and the take-home quiz answered. Completes Town Hall (the last stop). */
  const finishPayslip = (run) => show(outcomes.finishPayslip(game, run));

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
