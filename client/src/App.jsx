import { useEffect, useState } from 'react';
import { CATCH_HOWTO, CATCH_NOTE, CATCH_RULES } from './data/chapter1.js';
import { isBroke } from './game/outcomes.js';
import { useGameStore } from './store/useGameStore.js';
import SyncStatus from './components/SyncStatus.jsx';
import ForgetSaveDialog from './components/ForgetSaveDialog.jsx';
import ImportSavePrompt from './components/ImportSavePrompt.jsx';
import { BackToTitleButton, SettingsButton, SettingsDialog } from './components/Settings.jsx';
import { useAudio } from './audio/useAudio.js';
import { SoundProvider } from './audio/SoundContext.jsx';
import BeforeStart from './components/BeforeStart.jsx';
import { Scene, Stage } from './components/ui.jsx';
import { EdgeScene } from './components/SkyFrame.jsx';
import Start from './screens/Start.jsx';
import HowToPlay from './screens/HowToPlay.jsx';
import Character from './screens/Character.jsx';
import TownMap from './screens/ch1/TownMap.jsx';
import Result from './screens/ch1/Result.jsx';
// Each chapter's screens load on demand (code splitting); see screens/lazyScreens.js.
import {
  BankScene, Budget, CafeStory, CatchGame, Celebrate, Certificate, DealScene, EmailInspect, FinalStats, FinaleStory,
  HomeIntro, Kitchen, LinkCheck, Office, PLACE_CHAPTER, Payslip, Prologue, RoomStory, Saving, Security, SellerChat, Shops,
  Trace, Week, prefetch,
} from './screens/lazyScreens.js';
import ScreenBoundary from './components/ScreenBoundary.jsx';
import { EMPTY_ENVELOPES, WEEK_HOWTO, WEEK_NOTE, WEEK_RULES } from './data/chapter2.js';
import { CAFE_NOTE, CAFE_RULES, PHISH_HOWTO } from './data/chapter3.js';
import { BANK_HOWTO, BANK_NOTE, BANK_RULES, RULES_LINE, WELCOME_LINE } from './data/chapter5.js';
import { playerName } from './data/finale.js';
import { OFFICE_LINE, PAYSLIP_HOWTO, PAYSLIP_RULES } from './data/chapter6.js';
import { INTRO_BEATS, SAFE_BEATS, SCAMMED_BEATS, SHOP_HOWTO, SHOP_RULES } from './data/chapter4.js';

const TOWN_SCREENS = ['start', 'howto', 'character'];

const PLAYABLE = ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'];

/**
 * The screen flow. Progress lives in the game store (created in main.jsx with a ProgressGateway); this component
 * keeps only UI state (screen, round, result, allowance, flags, shop...) and stays as presentational as before.
 */
export default function App({ store, audio, initialScreen = 'start' }) {
  const { game, welcomeBack, sync, pending, legacy } = useGameStore(store);
  const { musicOn, musicVolume, sfxOn, sfxVolume } = useAudio(audio);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [screen, setScreen] = useState(initialScreen);
  const [forgetAsk, setForgetAsk] = useState(null); // null | 'forget' | 'new': the shared-computer confirm
  const [budget, setBudget] = useState(game.wallet); // wallet when the shopping trip started, so Retry starts fresh
  const [result, setResult] = useState(null);
  const [round, setRound] = useState(0); // remounts a mini-game on Retry
  const [allowance, setAllowance] = useState(0);
  const [weekStart, setWeekStart] = useState(EMPTY_ENVELOPES);
  const [flags, setFlags] = useState([]);
  const [links, setLinks] = useState([]);
  const [celebrate, setCelebrate] = useState(null); // place id just unlocked, for the map's unlock moment
  const [shop, setShop] = useState(initialScreen === 'chat' ? 'A' : null); // Chapter 4: 'A' (scam) or 'B' (safe)
  const [bankRun, setBankRun] = useState({ goalFirstTry: false, securityFirstTry: false }); // Chapter 5

  /** A mini-game ended: the store scores it (same rules as the server) and saves it; show the Result screen. */
  function show(place, run) {
    const r = store.submit(place, run);
    if (!r) { setScreen('map'); return; } // could not be scored at all: back to the map rather than a broken screen
    setResult(r);
    setScreen('result');
  }
  const finishGrocery = (run) => show('grocery', run);
  const finishWeek = (run) => show('home', run);
  const finishCafe = () => show('cafe', { flags, links });
  /** Chapter 4, Shop A: the seller vanished. No rewards; Retry goes back to the shops. */
  const finishScammed = () => show('mall', { shop: 'A' });
  /** Chapter 4, Shop B: paid safely. Completes the Mall and unlocks the Bank. */
  const finishSafe = () => show('mall', { shop: 'B' });
  /** Chapter 5: after Saving, Security and the Bank Rules reminder. Completes the Bank and unlocks Town Hall. */
  const finishBank = () => show('bank', bankRun);
  /** Chapter 6: payslip matched and the take-home quiz answered. Completes Town Hall (the last stop). */
  const finishPayslip = (run) => show('townhall', run);

  function visit(id) {
    if (id === 'grocery') { setBudget(game.tripBudget ?? game.wallet); setScreen('catchHowto'); }
    if (id === 'home') { setAllowance(game.weekBudget ?? game.wallet); setScreen('home'); }
    if (id === 'cafe') setScreen('cafeStory');
    if (id === 'mall') setScreen('mallIntro');
    if (id === 'bank') setScreen('bankIntro');
    if (id === 'townhall') setScreen('office');
  }

  const screens = {
    start: <Start savedName={game.player.name} onStart={() => { if (game.player.name) { setForgetAsk('new'); return; } store.newGame(); setScreen('character'); }} onContinue={() => setScreen('map')} onForget={() => setForgetAsk('forget')} onHowTo={() => setScreen('howto')} />,
    howto: <HowToPlay onBack={() => setScreen('start')} />,
    character: <Character initial={game.player} onConfirm={(player) => { store.confirmCharacter(player); setScreen('prologue'); }} />,
    prologue: <Prologue player={game.player} onDone={() => setScreen('kitchen')} />,
    kitchen: <Kitchen onDone={() => setScreen('map')} />,
    map: <TownMap game={game} playable={PLAYABLE} onVisit={visit} celebrate={celebrate} onCelebrated={() => setCelebrate(null)} onFinale={() => setScreen('finale')} broke={game.brokeEvent ?? isBroke(game)} onBrokeSeen={() => store.dismissBroke()} welcome={welcomeBack} onWelcomed={() => store.clearWelcome()} />,
    finale: <FinaleStory player={game.player.avatar} name={playerName(game.player)} onDone={() => setScreen('celebrate')} />,
    celebrate: <Celebrate player={game.player.avatar} name={playerName(game.player)} onDone={() => setScreen('finalStats')} />,
    finalStats: <FinalStats game={game} onContinue={() => setScreen('certificate')} />,
    certificate: <Certificate game={game} onPlayAgain={() => { store.newGame(); setScreen('character'); }} onMenu={() => setScreen('start')} />,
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

  const settings = settingsOpen && (
    <SettingsDialog
      musicOn={musicOn} musicVolume={musicVolume} sfxOn={sfxOn} sfxVolume={sfxVolume}
      onMusicOn={(on) => audio.setMusicOn(on)} onVolume={(v) => audio.setVolume(v)}
      onSfxOn={(on) => { audio.setSfxOn(on); if (on) audio.press(); }}
      onSfxVolume={(v) => { audio.setSfxVolume(v); audio.press(); }} // a preview, so the player hears the new level
      onClose={() => setSettingsOpen(false)}
    />
  );
  const settingsButton = (screen === 'start' || screen === 'map') && (
    <>
      {screen === 'map' && <BackToTitleButton onBack={() => setScreen('start')} />}
      <SettingsButton musicOn={musicOn} placement={screen === 'map' ? 'hud' : 'corner'} onOpen={() => setSettingsOpen(true)} />
    </>
  );

  // Prefetch what the player will need next while the browser is idle: the opening story from the title screens,
  // and every unlocked place (plus the Finale once all are done) from the map.
  const unlockedKey = game.unlocked.join();
  const allDone = PLAYABLE.every((id) => game.completed.includes(id));
  useEffect(() => {
    if (TOWN_SCREENS.includes(screen)) prefetch(['intro']);
    if (screen === 'map') prefetch([...game.unlocked.map((id) => PLACE_CHAPTER[id]).filter(Boolean), ...(allDone ? ['finale'] : [])]);
  }, [screen, unlockedKey, allDone]); // eslint-disable-line react-hooks/exhaustive-deps

  // Title, How to Play and Character share one Scene, so the sky and clouds stay put while the foreground fades between screens.
  if (TOWN_SCREENS.includes(screen)) {
    return (
      <SoundProvider value={audio.play}>
      <Stage>
        <Scene>
          <div key={screen} className="absolute inset-0 motion-safe:animate-screen"><ScreenBoundary>{screens[screen]}</ScreenBoundary></div>
        </Scene>
        {settingsButton}
        {screen === 'start' && forgetAsk && game.player.name && (
          <ForgetSaveDialog
            name={game.player.name}
            avatar={game.player.avatar}
            startingNew={forgetAsk === 'new'}
            onCancel={() => setForgetAsk(null)}
            onConfirm={() => { const next = forgetAsk; setForgetAsk(null); store.newGame(); if (next === 'new') setScreen('character'); }}
          />
        )}
        {screen === 'start' && legacy && <ImportSavePrompt name={legacy.name} avatar={legacy.avatar} onImport={() => store.importLegacy()} onDismiss={() => store.dismissLegacy()} />}
        <SyncStatus sync={sync} pending={pending} onRetry={() => store.retry()} />
        {settings}
      </Stage>
      </SoundProvider>
    );
  }
  return (
    <SoundProvider value={audio.play}>
    <Stage>
      <div key={screen} className="absolute inset-0 motion-safe:animate-fade"><ScreenBoundary>{screens[screen]}</ScreenBoundary></div>
      {settingsButton}
      <SyncStatus sync={sync} pending={pending} onRetry={() => store.retry()} placement={screen === 'map' ? 'top' : 'bottom'} />
      {settings}
    </Stage>
    </SoundProvider>
  );
}
