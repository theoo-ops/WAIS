const SAFE = [true, false, false, true, false, true];

/** One honest, playable run per place, in unlock order. */
export const PLAYTHROUGH = {
  grocery: { caught: { rice: 1, eggs: 2, soap: 3, busfare: 2 }, wants: [] },
  home: { start: { food: 166, transport: 50, savings: 50, fun: 70 }, choices: ['transport', 'food', 'fun', 'food', 'food', null, null] },
  cafe: { flags: ['sender', 'deadline', 'grammar', 'link'], links: SAFE.map((saysSafe, i) => ({ i, saysSafe })) },
  mall: { shop: 'B' },
  bank: { goalFirstTry: true, securityFirstTry: false },
  townhall: { mistakes: 1 },
};
