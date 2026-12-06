/* Chapter 2: Plan the Week — UI copy. Rule data, the week replay and scoring live in @wais/core (packages/core/domain/rules/home.js). */
import { EMPTY_ENVELOPES, ENVELOPES as CORE_ENVELOPES, WEEK as CORE_WEEK, rateWeek, weekOptions, xpForWeek } from '@wais/core';

export { EMPTY_ENVELOPES, rateWeek, weekOptions, xpForWeek };

export const CHAPTER2_TITLE = 'Chapter 2: Your Home';

/** Tips and the Tailwind classes for each envelope's colours (kept as full strings so Tailwind sees them). */
const ENVELOPE_STYLE = {
  food: { tip: 'Meals and snacks', fill: 'bg-env-food', tint: 'bg-env-food-tint', edge: 'border-env-food-edge', text: 'text-env-food-edge', hex: '#F7B96A', edgeHex: '#E0974A' },
  transport: { tip: 'Rides and fares', fill: 'bg-env-transport', tint: 'bg-env-transport-tint', edge: 'border-env-transport-edge', text: 'text-env-transport-edge', hex: '#8FC3EC', edgeHex: '#4F95CC' },
  savings: { tip: 'Money you keep', fill: 'bg-env-savings', tint: 'bg-env-savings-tint', edge: 'border-env-savings-edge', text: 'text-env-savings-edge', hex: '#86C79B', edgeHex: '#4E9F6B' },
  fun: { tip: 'Treats and hobbies', fill: 'bg-env-fun', tint: 'bg-env-fun-tint', edge: 'border-env-fun-edge', text: 'text-env-fun-edge', hex: '#F4A6C0', edgeHex: '#D9739A' },
};
export const ENVELOPES = CORE_ENVELOPES.map((e) => ({ ...e, ...ENVELOPE_STYLE[e.id] }));
export const ENV_BY_ID = Object.fromEntries(ENVELOPES.map((e) => [e.id, e]));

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

/** Each day's card. Costs, paying envelopes and which day ends the week are rule data in @wais/core. */
const WEEK_COPY = [
  { icon: 'bus', title: 'Bus fare to work', text: 'Your first day at the new job! The bus there costs ₱30.', options: [{}, {}, { title: 'Walk to work', sub: 'Long walk, ₱0' }] },
  { icon: 'fork', title: 'Lunch with coworkers', text: 'Your new coworkers invite you to lunch. It costs ₱40.', options: [{}, {}, { title: 'Bring baon', sub: 'Say no, ₱0' }] },
  { icon: 'gift', title: "Friend's birthday treat", text: 'Your friend is turning 21! A small treat for them costs ₱50.', options: [{}, { title: 'Make a card', sub: 'Skip, ₱0' }] },
  { icon: 'phone', title: 'Phone load', text: 'Your phone is out of load and you need it for work. It costs ₱30.', options: [{}, {}] },
  { icon: 'alert', title: 'Surprise: broken umbrella', text: 'Your umbrella broke in the rain! A new one costs ₱60.', options: [{}, {}, {}, {}] },
  { icon: 'tag', title: '"Buy 1 Get 1" snack sale', text: 'The store has a Buy 1 Get 1 snack sale. Two bags cost ₱35.', options: [{}, { title: 'Skip the sale', sub: 'Say no, ₱0' }] },
  { icon: 'chart', title: 'Payday plan check', text: "Payday is tomorrow! Let's see how your envelopes did this week.", options: [{ title: 'Check my envelopes', sub: 'See the results' }] },
];

/**
 * One event per day. Each option either pays `cost` from an envelope (`from`) or is free (`from: null`).
 * `last: true` marks the Day 7 check, which ends the week.
 */
export const WEEK = CORE_WEEK.map((d, k) => {
  const { options, ...copy } = WEEK_COPY[k];
  return { ...d, ...copy, options: d.options.map((o, j) => ({ ...o, ...options[j] })) };
});

/** "Before you start" guide: the same rules as rateWeek. */
export const WEEK_RULES = [
  { stars: 3, label: '0 mistakes' },
  { stars: 2, label: '1 mistake' },
  { stars: 1, label: '2 or more mistakes' },
];
export const WEEK_NOTE = 'A mistake is using Savings, letting an envelope run dry, or saving nothing.';

export function explainWeek({ savingsUsed, dry, savedNothing }) {
  const parts = [];
  if (savingsUsed) parts.push('You dipped into Savings when a surprise came up. Next time, try keeping a small buffer in Food or Fun first.');
  if (dry.length) parts.push(`Your ${dry.join(' and ')} envelope${dry.length > 1 ? 's' : ''} ran dry. Next week, put a little more there.`);
  if (savedNothing) parts.push('You did not put anything in Savings. Even ₱20 a week adds up!');
  if (!parts.length) return 'Your Savings stayed safe this week. When surprises came up, your envelopes covered them. That is what planning is for.';
  return parts.join(' ');
}
