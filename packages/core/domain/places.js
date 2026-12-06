/** The six playable places, in the order they unlock. After the last one comes the Finale. */
export const PLACE_ORDER = Object.freeze(['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall']);

/** The place a completed place unlocks (one at a time), or null after Town Hall. */
export const nextPlace = (place) => {
  const i = PLACE_ORDER.indexOf(place);
  return i >= 0 && i < PLACE_ORDER.length - 1 ? PLACE_ORDER[i + 1] : null;
};

export const isPlace = (id) => PLACE_ORDER.includes(id);

/** Sorts place ids into unlock order (sets are stored as sets; the DTO lists them in chain order). */
export const inPlaceOrder = (ids) => [...ids].sort((a, b) => PLACE_ORDER.indexOf(a) - PLACE_ORDER.indexOf(b));
