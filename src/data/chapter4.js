/* Chapter 4: Too Good to Be True — spotting scam online shops. Content and tuning in one place. */

export const CHAPTER4_TITLE = 'Chapter 4: Too Good to Be True';
export const ROOM_TITLE = 'Chapter 4: Your Room';

/** 4-4 header pill. */
export const HEADER_TEXT = 'Tap the shop you think is fake';

export const SHOP_HOWTO = {
  title: 'How to Play',
  subtitle: 'Spot the scam seller',
  steps: [
    { icon: 'search', title: 'Compare the shops', text: 'Check the URL, price, reviews and payment options.' },
    { icon: 'chat', title: 'Chat with the seller', text: 'Pick your replies carefully when the seller pushes you.' },
    { icon: 'shield', title: 'Pay safely', text: 'Ask for proof or walk away. Only use protected payments.' },
  ],
};

export const SHOPS = {
  A: {
    id: 'A',
    rows: [
      { label: 'URL', value: 'http://phone-deals-777.shop', mono: true },
      { label: 'Price', value: '₱3,500', note: '(usual ₱18,000)' },
      { label: 'Reviews', value: 'No reviews yet' },
      { label: 'Payment options', value: 'Bank transfer only' },
    ],
    seller: 'Only one left! Send payment now to hold it. Pay via personal account only.',
  },
  B: {
    id: 'B',
    rows: [
      { label: 'URL', value: 'https://www.techmart-ph.com', mono: true },
      { label: 'Price', value: '₱17,500' },
      { label: 'Reviews', value: '4.6 stars · 1,240 reviews' },
      { label: 'Payment options', value: 'Cash on delivery, e-wallet, card' },
    ],
    seller: 'Hello, our phone price is 17,500. You may choose different payment options to pay.',
  },
};

export const PLAYER_REPLY = "Can you send proof that it's brand new?";

/**
 * Room-scene beats. prop: what sits beside Ate Bea. player: show the player (4-2 only).
 * window: draw the phone-shop window. pose / beaX: Ate Bea's pose and left edge in px (default 77).
 */
export const INTRO_BEATS = [
  { banner: CHAPTER4_TITLE, mood: 'serious', player: 'sad', prop: 'cracked', window: true,
    text: "Your screen is still cracked. Let's find a replacement online, but watch out for deals that look too good." },
];

export const SCAMMED_BEATS = [
  { banner: ROOM_TITLE, mood: 'worried', prop: 'blocked', window: true,
    text: 'Oh no, the seller vanished with your money. Pressure and personal, a too-good deal.' },
  { banner: ROOM_TITLE, mood: 'worried', prop: 'steps', window: false,
    text: 'If this ever happens, save your screenshots, report it, and contact your bank or e-wallet right away.' },
];

export const SAFE_BEATS = [
  { banner: ROOM_TITLE, mood: 'happy', pose: 'placard', prop: null, window: true,
    text: 'Nice work! You checked the shop and paid safely. A fair price beats a too-good deal.' },
  { banner: ROOM_TITLE, mood: 'surprised', pose: 'present', beaX: 250, prop: 'phish', window: false,
    text: "Look at the seller's profile. The mask came off, it's Mr. Phish again! Same trick, new disguise. Good thing you checked the clues." },
];

export const SCAM_STEPS = ['Save the screenshots', 'Report the seller', 'Contact your bank or e‑wallet'];

export const MALL_XP = 60;
export const MALL_BADGE = 'Scam Buster';
export const EXPLAIN_SCAMMED = 'The seller refused cash on delivery.';
export const EXPLAIN_SAFE = 'Shop B had a fair price, real reviews and safe payment options.';
