/* Chapter 2: Plan the Week. Rule data, the week replay and scoring (UI copy lives in the client). */

/** Envelope ids and the labels rateWeek reports in `dry`. */
export const ENVELOPES = Object.freeze([
  { id: 'food', label: 'Food', kind: 'need' },
  { id: 'transport', label: 'Transport', kind: 'need' },
  { id: 'savings', label: 'Savings', kind: 'savings' },
  { id: 'fun', label: 'Fun', kind: 'want' },
]);
export const ENVELOPE_IDS = Object.freeze(ENVELOPES.map((e) => e.id));
export const EMPTY_ENVELOPES = Object.freeze({ food: 0, transport: 0, savings: 0, fun: 0 });

/**
 * One event per day. Each option either pays `cost` from an envelope (`from`) or is free (`from: null`).
 * `last: true` marks the Day 7 check, which ends the week.
 */
export const WEEK = Object.freeze([
  { day: 1, cost: 30, options: [{ from: 'transport' }, { from: 'fun' }, { from: null }] },
  { day: 2, cost: 40, options: [{ from: 'food' }, { from: 'fun' }, { from: null }] },
  { day: 3, cost: 50, options: [{ from: 'fun' }, { from: null }] },
  { day: 4, cost: 30, options: [{ from: 'food' }, { from: 'fun' }] },
  { day: 5, cost: 60, surprise: true, options: [{ from: 'food' }, { from: 'transport' }, { from: 'fun' }, { from: 'savings' }] },
  { day: 6, cost: 35, options: [{ from: 'fun' }, { from: null }] },
  { day: 7, cost: 0, last: true, options: [{ from: null }] },
]);

/**
 * The choices a day offers with these balances: an envelope option is `ok` only if it holds the cost,
 * and if nothing is affordable a free "Skip it" option is added. Same rules as the Week screen.
 */
export function weekOptions(ev, bal) {
  const opts = ev.options.map((o) => (o.from ? { ...o, ok: bal[o.from] >= ev.cost } : { ...o, ok: true }));
  if (!opts.some((o) => o.ok)) opts.push({ from: null, skip: true, ok: true });
  return opts;
}

/**
 * Replays the week from the starting envelopes and one choice per day (the paying envelope id, or null).
 * Returns { end, log }, or { error: { day, message } } if a choice was not on offer that day.
 */
export function replayWeek(start, choices) {
  let bal = { ...start };
  const log = [];
  for (let k = 0; k < WEEK.length; k++) {
    const ev = WEEK[k];
    const choice = choices[k];
    const opt = weekOptions(ev, bal).find((o) => o.ok && o.from === choice);
    if (!opt) return { error: { day: ev.day, message: `Day ${ev.day}: that choice is not available` } };
    if (opt.from && ev.cost) bal = { ...bal, [opt.from]: bal[opt.from] - ev.cost };
    log.push({ day: ev.day, from: ev.cost ? opt.from : null, cost: opt.from ? ev.cost : 0 });
  }
  return { end: bal, log };
}

/**
 * Stars: 3 = Savings untouched, something saved, and no spending envelope empty.
 * 2 = exactly one problem (Savings used, nothing saved, or one envelope empty). 1 = otherwise.
 */
export function rateWeek({ start, end, log }) {
  const savingsUsed = log.some((l) => l.from === 'savings');
  const dry = ENVELOPES.filter((e) => e.id !== 'savings' && end[e.id] === 0).map((e) => e.label);
  const savedNothing = start.savings === 0;
  const problems = (savingsUsed ? 1 : 0) + dry.length + (savedNothing ? 1 : 0);
  const stars = problems === 0 ? 3 : problems === 1 ? 2 : 1;
  return { stars, savingsUsed, dry, savedNothing };
}

export const xpForWeek = (stars) => stars * 20;

export const HOME_BADGE = 'Budget Master';
