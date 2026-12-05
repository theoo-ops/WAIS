/*
 * End-of-mini-game outcomes. The rules (stars, XP, badges, wallet, unlocks) are @wais/core's applyResult,
 * the same code the server runs. This module only turns a run into the core's input and the core's facts into
 * what the Result screen shows (title, retry, unlock label, explanation), which stays client-side.
 *
 * finish*(game, run) -> { game, result }, used for the instant, optimistic result; the game store then
 * reconciles with the gateway (server or local).
 */
import { LEGACY_BLANK, applyResult, isBroke as coreIsBroke, migrate as coreMigrate, progressFromDTO, toProgressDTO } from '@wais/core';
import { explainRun } from '../data/chapter1.js';
import { explainWeek } from '../data/chapter2.js';
import { explainCafe } from '../data/chapter3.js';
import { EXPLAIN_SAFE, EXPLAIN_SCAMMED } from '../data/chapter4.js';
import { EXPLAIN_BANK } from '../data/chapter5.js';
import { EXPLAIN_PAYSLIP, MAX_PAYSLIP_MISTAKES } from '../data/chapter6.js';

/** A fresh game, no player yet: the same BLANK object the client always started from. */
export const BLANK = LEGACY_BLANK;

export const isBroke = coreIsBroke;
export const migrate = coreMigrate;

/** What each place's screen hands over, reduced to the raw input the core and the server accept. */
export const toInput = {
  grocery: (run) => ({ caught: run.caught, wants: run.wants }),
  home: (run) => ({ start: run.start, choices: run.log.map((l) => l.from) }),
  cafe: (run) => ({ flags: run.flags, links: run.links.map(({ i, saysSafe }) => ({ i, saysSafe })) }),
  mall: (run) => ({ shop: run.shop }),
  bank: (run) => ({ goalFirstTry: Boolean(run.goalFirstTry), securityFirstTry: Boolean(run.securityFirstTry) }),
  townhall: (run) => ({ mistakes: Math.min(run.mistakes, MAX_PAYSLIP_MISTAKES), ...(run.timedOut ? { timedOut: true } : {}) }), // any 3+ is 1 star
};

/** The Result screen for a place, from the core's facts and the game after the result. */
export function buildResult(place, facts, game, run) {
  const { stars, xpGain, badge } = facts;
  const wallet = game.wallet;
  switch (place) {
    case 'grocery':
      return {
        retry: 'catch',
        retryOnly: stars === 0,
        unlockId: facts.allNeeds ? 'home' : null,
        title: facts.allNeeds ? 'Task Completed!' : "Time's Up!",
        stars, xpGain, wallet, badge, unlocked: facts.allNeeds ? 'Home' : null,
        explanation: explainRun({ wants: run.wants, allNeeds: facts.allNeeds, wallet }),
      };
    case 'home':
      return {
        retry: 'budget', unlockId: 'cafe', title: 'Task Completed!',
        stars, xpGain, wallet, badge, unlocked: 'Internet Cafe',
        explanation: explainWeek(facts),
      };
    case 'cafe':
      return {
        retry: 'email', unlockId: 'mall', title: 'Task Completed!',
        stars, xpGain, wallet, badge, unlocked: 'Mall',
        explanation: explainCafe({ flags: facts.flags, links: facts.links }),
      };
    case 'mall':
      return run.shop === 'A'
        ? { retry: 'shops', retryOnly: true, unlockId: null, title: 'Try Again!', stars: 0, xpGain: 0, wallet, badge: null, unlocked: null, explanation: EXPLAIN_SCAMMED }
        : { retry: 'shops', unlockId: 'bank', title: 'Task Completed!', stars, xpGain, wallet, badge, unlocked: 'Bank', explanation: EXPLAIN_SAFE };
    case 'bank':
      return {
        retry: 'saving', unlockId: 'townhall', title: 'Task Completed!',
        stars, xpGain, wallet, badge, unlocked: 'Town Hall',
        explanation: EXPLAIN_BANK,
      };
    case 'townhall':
      if (facts.timedOut) { // out of time: no stars, nothing saved, Retry only
        return {
          retry: 'payslip', retryOnly: true, unlockId: null, title: "Time's Up!",
          stars: 0, xpGain: 0, wallet, badge: null, unlocked: null,
          explanation: 'Time ran out before you finished your payslip. Read the table one line at a time, and use Pause if you need a moment. Try again!',
        };
      }
      return {
        retry: 'payslip', unlockId: null, title: 'Task Completed!',
        stars, xpGain, wallet, badge, badge2: facts.badge2, unlocked: null,
        explanation: EXPLAIN_PAYSLIP,
      };
    default:
      throw new Error(`unknown place ${place}`);
  }
}

/** Runs the core rules on the client's copy of the game. Returns { game, facts, changed }. Throws core errors. */
export function applyLocally(game, place, input) {
  const { progress, facts, changed } = applyResult(progressFromDTO(game), place, input);
  return { game: changed ? toProgressDTO(game.player, progress) : game, facts, changed };
}

/** One place's outcome: the next game state, the raw input to send, and the Result screen. */
export function finish(place, game, run) {
  const input = toInput[place](run);
  const { game: next, facts, changed } = applyLocally(game, place, input);
  const result = buildResult(place, facts, next, run);
  // A replay of a finished place: the next place was already open, so no "Unlocked" line and no map celebration.
  if (result.unlockId && game.unlocked.includes(result.unlockId)) {
    result.unlockId = null;
    result.unlocked = null;
  }
  return { game: next, facts, changed, input, result };
}

export const finishGrocery = (g, run) => finish('grocery', g, run);
export const finishWeek = (g, run) => finish('home', g, run);
export const finishCafe = (g, run) => finish('cafe', g, run);
/** Chapter 4, Shop A: the seller vanished. No rewards and nothing saved; Retry goes back to the shops. */
export const finishScammed = (g) => finish('mall', g, { shop: 'A' });
/** Chapter 4, Shop B: paid safely. Completes the Mall and unlocks the Bank. */
export const finishSafe = (g) => finish('mall', g, { shop: 'B' });
export const finishBank = (g, run) => finish('bank', g, run);
export const finishPayslip = (g, run) => finish('townhall', g, run);
