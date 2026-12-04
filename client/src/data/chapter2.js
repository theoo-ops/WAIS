/* Chapter 2: Plan the Week — content and tuning in one place. */

export const CHAPTER2_TITLE = 'Chapter 2: Your Home';

/** Envelope ids, labels and the Tailwind classes for their colours (kept as full strings so Tailwind sees them). */
export const ENVELOPES = [
  { id: 'food', label: 'Food', tip: 'Meals and snacks', kind: 'need', fill: 'bg-env-food', tint: 'bg-env-food-tint', edge: 'border-env-food-edge', text: 'text-env-food-edge', hex: '#F7B96A', edgeHex: '#E0974A' },
  { id: 'transport', label: 'Transport', tip: 'Rides and fares', kind: 'need', fill: 'bg-env-transport', tint: 'bg-env-transport-tint', edge: 'border-env-transport-edge', text: 'text-env-transport-edge', hex: '#8FC3EC', edgeHex: '#4F95CC' },
  { id: 'savings', label: 'Savings', tip: 'Money you keep', kind: 'savings', fill: 'bg-env-savings', tint: 'bg-env-savings-tint', edge: 'border-env-savings-edge', text: 'text-env-savings-edge', hex: '#86C79B', edgeHex: '#4E9F6B' },
  { id: 'fun', label: 'Fun', tip: 'Treats and hobbies', kind: 'want', fill: 'bg-env-fun', tint: 'bg-env-fun-tint', edge: 'border-env-fun-edge', text: 'text-env-fun-edge', hex: '#F4A6C0', edgeHex: '#D9739A' },
];
export const ENV_BY_ID = Object.fromEntries(ENVELOPES.map((e) => [e.id, e]));
export const EMPTY_ENVELOPES = { food: 0, transport: 0, savings: 0, fun: 0 };

export const HOME_BEATS = [
  'Welcome home! Your fridge looks much happier after that grocery trip.',
  'Payday is still a week away, and you have ₱{wallet} left. It has to last all seven days.',
  'Last time, money just went wherever it wanted. That is how wallets run dry.',
  "No more guessing, okay? This week, let's plan first. Here are four envelopes: Food, Transport, Savings, and Fun.",
];

export const WEEK_HOWTO = {
  title: 'How to Play',
  subtitle: 'Plan the Week',
  steps: [
    { icon: 'mail', title: 'Fill the envelopes', text: 'Split your money into Food, Transport, Savings, and Fun. The 50/30/20 guide helps.' },
    { icon: 'calendar', title: 'Pick an envelope', text: 'Each day an event card pops up. Choose which envelope pays, or say no.' },
    { icon: 'chart', title: 'Check Day 7', text: "See what's left, how much you saved, and if any envelope ran dry." },
  ],
};

export const BUDGET_STEP = 10;
export const NUDGE_AFTER_MS = 10000;

/**
 * One event per day. Each option either pays `cost` from an envelope (`from`) or is free (`from: null`).
 * `last: true` marks the Day 7 check, which ends the week.
 */
export const WEEK = [
  { day: 1, icon: 'bus', title: 'Bus fare to work', text: 'Your first day at the new job! The bus there costs ₱30.', cost: 30,
    options: [{ from: 'transport' }, { from: 'fun' }, { from: null, title: 'Walk to work', sub: 'Long walk, ₱0' }] },
  { day: 2, icon: 'fork', title: 'Lunch with coworkers', text: 'Your new coworkers invite you to lunch. It costs ₱40.', cost: 40,
    options: [{ from: 'food' }, { from: 'fun' }, { from: null, title: 'Bring baon', sub: 'Say no, ₱0' }] },
  { day: 3, icon: 'gift', title: "Friend's birthday treat", text: 'Your friend is turning 21! A small treat for them costs ₱50.', cost: 50,
    options: [{ from: 'fun' }, { from: null, title: 'Make a card', sub: 'Skip, ₱0' }] },
  { day: 4, icon: 'phone', title: 'Phone load', text: 'Your phone is out of load and you need it for work. It costs ₱30.', cost: 30,
    options: [{ from: 'food' }, { from: 'fun' }] },
  { day: 5, icon: 'alert', title: 'Surprise: broken umbrella', text: 'Your umbrella broke in the rain! A new one costs ₱60.', cost: 60, surprise: true,
    options: [{ from: 'food' }, { from: 'transport' }, { from: 'fun' }, { from: 'savings' }] },
  { day: 6, icon: 'tag', title: '"Buy 1 Get 1" snack sale', text: 'The store has a Buy 1 Get 1 snack sale. Two bags cost ₱35.', cost: 35,
    options: [{ from: 'fun' }, { from: null, title: 'Skip the sale', sub: 'Say no, ₱0' }] },
  { day: 7, icon: 'chart', title: 'Payday plan check', text: "Payday is tomorrow! Let's see how your envelopes did this week.", cost: 0, last: true,
    options: [{ from: null, title: 'Check my envelopes', sub: 'See the results' }] },
];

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

/** "Before you start" guide: the same rules as rateWeek. */
export const WEEK_RULES = [
  { stars: 3, label: '0 mistakes' },
  { stars: 2, label: '1 mistake' },
  { stars: 1, label: '2 or more mistakes' },
];
export const WEEK_NOTE = 'A mistake is using Savings, letting an envelope run dry, or saving nothing.';

export const xpForWeek = (stars) => stars * 20;

export function explainWeek({ savingsUsed, dry, savedNothing }) {
  const parts = [];
  if (savingsUsed) parts.push('You dipped into Savings when a surprise came up. Next time, try keeping a small buffer in Food or Fun first.');
  if (dry.length) parts.push(`Your ${dry.join(' and ')} envelope${dry.length > 1 ? 's' : ''} ran dry. Next week, put a little more there.`);
  if (savedNothing) parts.push('You did not put anything in Savings. Even ₱20 a week adds up!');
  if (!parts.length) return 'Your Savings stayed safe this week. When surprises came up, your envelopes covered them. That is what planning is for.';
  return parts.join(' ');
}
