/* Chapter 4: Too Good to Be True — spotting scam online shops. UI copy; XP and the badge live in @wais/core (packages/core/domain/rules/mall.js). */
import { MALL_BADGE, MALL_XP } from '@wais/core';

export { MALL_BADGE, MALL_XP };

export const CHAPTER4_TITLE = 'Chapter 4: Too Good to Be True';
export const ROOM_TITLE = 'Chapter 4: Your Room';
/** Banner for the Gadget Hub (mall) beats. */
export const MALL_TITLE = 'Chapter 4: Mall';

/** "Before you start" guide for the shop pick: the safe shop scores 3 stars, the fake shop 0. */
export const SHOP_RULES = [
  { stars: 3, label: 'Buy from the safe shop' },
  { stars: 0, label: 'Pay the fake shop' },
];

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
  { banner: MALL_TITLE, mood: 'worried', prop: 'blocked', window: true,
    text: 'Oh no, the seller vanished with your money. Pressure and personal, a too-good deal.' },
  { banner: MALL_TITLE, mood: 'worried', prop: 'steps', window: false,
    text: 'If this ever happens, save your screenshots, report it, and contact your bank or e-wallet right away.' },
];

export const SAFE_BEATS = [
  { banner: MALL_TITLE, mood: 'happy', pose: 'placard', prop: null, window: true,
    text: 'Nice work! You checked the shop and paid safely. A fair price beats a too-good deal.' },
  { banner: MALL_TITLE, mood: 'surprised', pose: 'present', beaX: 250, prop: 'phish', window: false,
    text: "Look at the seller's profile. The mask came off, it's Mr. Phish again! Same trick, new disguise. Good thing you checked the clues." },
];

export const SCAM_STEPS = ['Save the screenshots', 'Report the seller', 'Contact your bank or e‑wallet'];

export const EXPLAIN_SCAMMED = 'The seller refused cash on delivery.';
export const EXPLAIN_SAFE = 'Shop B had a fair price, real reviews and safe payment options.';

/* ---------- 4-2 "The Deal": the MEGA SALE ad, checked with Ate Bea in your room ---------- */

export const DEAL_AD = { tag: 'MEGA SALE TODAY', price: '₱2,999', was: '₱18,999', urgency: 'Only 1 left! Pay now' };

export const DEAL_PAGE = {
  url: 'http://techhub-sale.xyz',
  shop: 'TechHub Sale Outlet',
  product: 'Brand-new phone · 256 GB · Sealed box',
  price: '₱2,999',
  was: '₱18,999',
  off: '-84%',
  stock: 'Only 1 left!',
  payment: 'Payment: personal bank transfer only',
};

/** Countdown starts at 04:59 and quietly restarts at 05:00 when it runs out (a hidden scam clue). */
export const DEAL_TIMER = 300;

/* Player expressions in the spec, mapped to the Avatar moods. */
export const FACE = { excited: 'excited', thinking: 'confused', surprised: 'surprised', worried: 'worried', happy: 'smile', determined: 'serious' };

export const DEAL_LINES = {
  temptation: "₱2,999 for a brand-new phone?! And there's only one left. I'd better grab it before someone else does!",
  salePage: 'The sale ends in five minutes, and they want me to pay right now by bank transfer… Should I just pay?',
  choiceA: 'Pay ₱2,999 now',
  choiceB: 'Wait, something feels off',
  stepInA: "Wait! Don't send that yet! Rushing you to pay before you can think is exactly what scammers want.",
  stepInB: "Good call to pause! Let's look at this deal together before you send a single peso.",
  spotIntro: 'When a deal looks too good to be true, it usually is. Find the 4 red flags on this page. Tap each one.',
  allFound: "That's all four!",
  recap: 'Great eyes! A huge discount, a rushing timer, a strange link and an unsafe payment. Those are the classic signs of a scam.',
  decision: "So before I buy anything, I'll compare this shop with the official store and ask the seller for proof.",
  handoff: 'Exactly. Check the shops, chat with the seller, and only pay the safe way. Ready, scam buster?',
};

/** The 4 red flags, in page order. area: what the hint names. */
export const DEAL_FLAGS = {
  url: { area: 'the link', label: 'Website link', text: "Look at the link. No https lock, and a strange '.xyz' name instead of the store's official website." },
  price: { area: 'the price', label: 'Price and discount', text: 'A brand-new phone at 84% off? Real stores almost never cut that much. A price this low is bait.' },
  urgency: { area: 'the stock and countdown', label: 'Stock and countdown', text: "'Only 1 left!' and a ticking countdown are there to make you panic, so you pay before you check." },
  payment: { area: 'the payment method', label: 'Payment method', text: 'Personal bank transfer only means no buyer protection. Once you send it, the money is gone.' },
};

export const DEAL_DECOYS = {
  photo: { label: 'Product photo', text: 'The photo looks nice, but anyone can copy a product photo. Keep looking for the warning signs!' },
  name: { label: 'Product name', text: 'The product name looks normal. Check the parts that ask for your money or your trust.' },
  pay: { label: 'Pay now button', text: 'Not yet! Find all the red flags before you even think about paying.' },
};

export const DEAL_END = {
  title: 'Red flags spotted!',
  subtitle: 'Chapter 4-2 complete · You stopped before paying',
  chips: [
    { icon: 'link', title: 'Strange link', text: 'no https, odd .xyz site' },
    { icon: 'tag', title: 'Unreal price', text: '84% off a new phone' },
    { icon: 'alert', title: 'Fake urgency', text: 'countdown + "only 1 left"' },
    { icon: 'bankb', title: 'Unsafe payment', text: 'personal transfer only' },
  ],
  next: 'Up next · Chapter 4-3: How to Play. Compare the shops, chat with the seller, pay the safe way.',
};
