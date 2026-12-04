/* Chapter 1: Payday Basics — UI copy. Rule data and scoring live in @wais/core (packages/core/domain/rules/grocery.js). */
import { CATCH_TUNING, EMPTY_CAUGHT, NEEDS as CORE_NEEDS, NEED_TOTAL, WANTS as CORE_WANTS, rateRun, xpForStars } from '@wais/core';

export { CATCH_TUNING, EMPTY_CAUGHT, NEED_TOTAL, rateRun, xpForStars };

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

/** Display names and the Want explanations; quantities and prices are rule data in @wais/core. */
const NEED_NAMES = { rice: 'Rice', eggs: 'Eggs', soap: 'Soap', busfare: 'Bus Fare' };
const WANT_COPY = {
  soda: { name: 'Soda', why: 'Soda is a treat. Water keeps you going just as well, so it is a want.' },
  chips: { name: 'Chips', why: 'Chips are a snack. Nice to have, but they were not on your list.' },
  candy: { name: 'Candy', why: 'Candy is a sweet treat, so it is a want.' },
  sneakers: { name: 'Sneakers', why: '' },
};

/** Shopping list: catch `need` of each. Price comes out of the budget when caught. */
export const NEEDS = CORE_NEEDS.map((it) => ({ ...it, name: NEED_NAMES[it.id] }));
export const WANTS = CORE_WANTS.map((it) => ({ ...it, ...WANT_COPY[it.id] }));

export const ITEM_BY_ID = Object.fromEntries([...NEEDS, ...WANTS].map((it) => [it.id, it]));

/** "Before you start" guide: the same rules as rateRun (under half the needs scores 0). */
export const CATCH_RULES = [
  { stars: 3, label: 'All needs, 0 wants' },
  { stars: 2, label: 'All needs, 1 to 2 wants' },
  { stars: 1, label: '3+ wants or a need missed' },
];
export const CATCH_NOTE = 'Needs are the items on your shopping list. Wants are everything else.';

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
