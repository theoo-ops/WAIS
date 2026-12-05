/*
 * Code splitting: each chapter's screens live in their own file, fetched the first time they are needed (or
 * earlier, by prefetch()). The title, How to Play, Character, the town map and the Result screen stay in the main
 * bundle because players pass through them constantly.
 */
import { lazy } from 'react';

/** One loader per chapter file. import() is cached, so calling a loader twice fetches once. */
export const chapterLoaders = {
  intro: () => import('./chapters/intro.js'),
  ch1: () => import('./chapters/ch1.js'),
  ch2: () => import('./chapters/ch2.js'),
  ch3: () => import('./chapters/ch3.js'),
  ch4: () => import('./chapters/ch4.js'),
  ch5: () => import('./chapters/ch5.js'),
  ch6: () => import('./chapters/ch6.js'),
  finale: () => import('./chapters/finale.js'),
};

/** Which chapter file a map place needs. */
export const PLACE_CHAPTER = { grocery: 'ch1', home: 'ch2', cafe: 'ch3', mall: 'ch4', bank: 'ch5', townhall: 'ch6' };

const screen = (chapter, name) => lazy(() => chapterLoaders[chapter]().then((m) => ({ default: m[name] })));

export const Prologue = screen('intro', 'Prologue');
export const Kitchen = screen('intro', 'Kitchen');
export const CatchGame = screen('ch1', 'CatchGame');
export const HomeIntro = screen('ch2', 'HomeIntro');
export const Budget = screen('ch2', 'Budget');
export const Week = screen('ch2', 'Week');
export const CafeStory = screen('ch3', 'CafeStory');
export const EmailInspect = screen('ch3', 'EmailInspect');
export const LinkCheck = screen('ch3', 'LinkCheck');
export const Trace = screen('ch3', 'Trace');
export const RoomStory = screen('ch4', 'RoomStory');
export const DealScene = screen('ch4', 'DealScene');
export const Shops = screen('ch4', 'Shops');
export const SellerChat = screen('ch4', 'SellerChat');
export const BankScene = screen('ch5', 'BankScene');
export const Saving = screen('ch5', 'Saving');
export const Security = screen('ch5', 'Security');
export const Office = screen('ch6', 'Office');
export const Payslip = screen('ch6', 'Payslip');
export const FinaleStory = screen('finale', 'FinaleStory');
export const Celebrate = screen('finale', 'Celebrate');
export const FinalStats = screen('finale', 'FinalStats');
export const Certificate = screen('finale', 'Certificate');

/**
 * Fetches chapter files in the background when the browser is idle, so entering a chapter never waits.
 * Failures are ignored here; if a file really cannot load, the screen's error card offers a reload.
 */
export function prefetch(chapters) {
  const run = () => chapters.forEach((c) => chapterLoaders[c]?.().catch(() => {}));
  if (typeof requestIdleCallback === 'function') requestIdleCallback(run, { timeout: 2000 });
  else setTimeout(run, 300);
}
