/* Chapter 1: Payday Basics — content and tuning in one place. */

export const CHAPTER_TITLE = 'Chapter 1: Payday Basics';

export const KITCHEN_LINE =
  "Uh-oh, the fridge is empty! Let's go to the grocery for your first shopping trip. I'll show you the way.";

export const MAP_TIP = 'This is the Town Map! Go to the Grocery of Aling Nena to start shopping.';

/**
 * Brightville town map (viewBox 0 0 1200 675). x/y = base centre of each building; every building is the
 * same 170 x 140 footprint. Order of progress: Grocery → Home → Internet Cafe → Town Hall → Bank → Mall.
 */
export const PLACES = [
  { id: 'grocery', label: 'Grocery', icon: 'cart', x: 200, y: 274 },
  { id: 'home', label: 'Home', icon: 'mail', x: 600, y: 274 },
  { id: 'cafe', label: 'Internet Cafe', icon: 'at', x: 1000, y: 274 },
  { id: 'townhall', label: 'Town Hall', icon: 'doc', x: 200, y: 610 },
  { id: 'bank', label: 'Bank', icon: 'peso', x: 600, y: 610 },
  { id: 'mall', label: 'Mall', icon: 'bag', x: 1000, y: 610 },
];

/** What a current destination says when its chapter isn't built yet. */
export const PLACE_NOTES = {
  mall: 'The Mall opens in Chapter 4!',
};

export const CATCH_HOWTO = {
  title: 'How to Play',
  subtitle: 'Catch the Needs',
  steps: [
    { icon: 'arrows', title: 'Move the cart', text: 'Slide the cart left and right to catch the items as they fall.' },
    { icon: 'cart', title: 'Catch the Needs', text: 'Catch the Needs on your shopping list and dodge the Wants.' },
    { icon: 'tag', title: 'Skip the shiny one', text: 'A golden 70% OFF item drops fast. Catching it costs your budget!' },
  ],
};

/** Shopping list: catch `need` of each. Price comes out of the budget when caught. */
export const NEEDS = [
  { id: 'rice', name: 'Rice', need: 1, price: 50 },
  { id: 'eggs', name: 'Eggs', need: 2, price: 12 },
  { id: 'soap', name: 'Soap', need: 3, price: 20 },
  { id: 'busfare', name: 'Bus Fare', need: 2, price: 15 },
];

export const WANTS = [
  { id: 'soda', name: 'Soda', price: 25, why: 'Soda is a treat. Water keeps you going just as well, so it is a want.' },
  { id: 'chips', name: 'Chips', price: 20, why: 'Chips are a snack. Nice to have, but they were not on your list.' },
  { id: 'candy', name: 'Candy', price: 10, why: 'Candy is a sweet treat, so it is a want.' },
  { id: 'sneakers', name: 'Sneakers', price: 120, shiny: true, why: '' },
];

export const ITEM_BY_ID = Object.fromEntries([...NEEDS, ...WANTS].map((it) => [it.id, it]));
export const NEED_TOTAL = NEEDS.reduce((n, it) => n + it.need, 0);
export const EMPTY_CAUGHT = Object.fromEntries(NEEDS.map((it) => [it.id, 0]));

export const CATCH_TUNING = {
  seconds: 45,
  spawnEvery: 0.85,     // s between drops
  wantChance: 0.4,      // chance a drop is a Want
  fallSpeed: 115,       // px/s for normal items
  shinySpeed: 250,      // px/s for the 70% OFF sneakers
  shinyCooldown: 7,     // s between sneaker drops
  cartSpeed: 540,       // px/s with keys or arrow buttons
  pointsNeed: 10,
  pointsWant: -5,
};

/** Stars: all Needs and no Wants = 3, all Needs and up to 2 Wants = 2, otherwise 1 (0 if under half the list). */
export function rateRun({ caught, wants }) {
  const got = NEEDS.reduce((n, it) => n + Math.min(caught[it.id] || 0, it.need), 0);
  const allNeeds = got === NEED_TOTAL;
  let stars;
  if (allNeeds) stars = wants.length === 0 ? 3 : wants.length <= 2 ? 2 : 1;
  else stars = got >= NEED_TOTAL / 2 ? 1 : 0;
  return { got, allNeeds, stars };
}

/** "Before you start" guide: the same rules as rateRun (under half the needs scores 0). */
export const CATCH_RULES = [
  { stars: 3, label: 'All needs, 0 wants' },
  { stars: 2, label: 'All needs, 1 to 2 wants' },
  { stars: 1, label: '3+ wants or a need missed' },
];
export const CATCH_NOTE = 'Needs are the items on your shopping list. Wants are everything else.';

export const xpForStars = (stars) => (stars ? 10 + stars * 10 : 0);

export function explainRun({ wants, allNeeds, wallet }) {
  if (wants.includes('sneakers')) {
    return 'You caught the 70% OFF sneakers and lost ₱120. A discount only saves money if you needed the item. Can you do your job without them? If your old pair works, they are a want.';
  }
  if (wants.length) {
    const lost = wants.reduce((n, id) => n + ITEM_BY_ID[id].price, 0);
    return `${ITEM_BY_ID[wants[0]].why} The Wants you caught cost you ₱${lost}.`;
  }
  if (!allNeeds) return 'Time ran out before you got everything on your list. Needs come first, so grab them before anything else.';
  return `You caught every Need and dodged every Want. That keeps ₱${wallet} in your wallet until payday!`;
}
