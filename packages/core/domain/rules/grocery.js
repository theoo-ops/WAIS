/* Chapter 1: Payday Basics. Rule data and scoring (UI copy lives in the client). */

/** Shopping list: catch `need` of each. Price comes out of the budget when caught. */
export const NEEDS = Object.freeze([
  { id: 'rice', need: 1, price: 50 },
  { id: 'eggs', need: 2, price: 12 },
  { id: 'soap', need: 3, price: 20 },
  { id: 'busfare', need: 2, price: 15 },
]);

export const WANTS = Object.freeze([
  { id: 'soda', price: 25 },
  { id: 'chips', price: 20 },
  { id: 'candy', price: 10 },
  { id: 'sneakers', price: 120, shiny: true },
]);

export const NEED_IDS = Object.freeze(NEEDS.map((n) => n.id));
export const WANT_IDS = Object.freeze(WANTS.map((w) => w.id));
export const PRICES = Object.freeze(Object.fromEntries([...NEEDS, ...WANTS].map((it) => [it.id, it.price])));
export const NEED_BY_ID = Object.freeze(Object.fromEntries(NEEDS.map((n) => [n.id, n])));
export const NEED_TOTAL = NEEDS.reduce((n, it) => n + it.need, 0);
export const EMPTY_CAUGHT = Object.freeze(Object.fromEntries(NEEDS.map((it) => [it.id, 0])));

export const CATCH_TUNING = Object.freeze({
  seconds: 45,
  spawnEvery: 0.85, // s between drops
  wantChance: 0.4, // chance a drop is a Want
  fallSpeed: 115, // px/s for normal items
  shinySpeed: 250, // px/s for the 70% OFF sneakers
  shinyCooldown: 7, // s between sneaker drops
  cartSpeed: 540, // px/s with keys or arrow buttons
  pointsNeed: 10,
  pointsWant: -5,
});

/** The most items one 45 s round can drop (one every `spawnEvery` s), so no honest run catches more. */
export const MAX_DROPS = Math.ceil(CATCH_TUNING.seconds / CATCH_TUNING.spawnEvery);

/** What a trip cost: every caught need and want at its price. */
export const tripCost = ({ caught, wants }) =>
  NEEDS.reduce((n, it) => n + (caught[it.id] || 0) * it.price, 0) + wants.reduce((n, id) => n + PRICES[id], 0);

/** Stars: all Needs and no Wants = 3, all Needs and up to 2 Wants = 2, otherwise 1 (0 if under half the list). */
export function rateRun({ caught, wants }) {
  const got = NEEDS.reduce((n, it) => n + Math.min(caught[it.id] || 0, it.need), 0);
  const allNeeds = got === NEED_TOTAL;
  let stars;
  if (allNeeds) stars = wants.length === 0 ? 3 : wants.length <= 2 ? 2 : 1;
  else stars = got >= NEED_TOTAL / 2 ? 1 : 0;
  return { got, allNeeds, stars };
}

export const xpForStars = (stars) => (stars ? 10 + stars * 10 : 0);

export const GROCERY_BADGE = 'Smart Shopper';
