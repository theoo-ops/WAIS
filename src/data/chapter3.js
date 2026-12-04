/* Chapter 3: Unknown Number — phishing awareness. Content and tuning in one place. */

/** 3-2 to 3-4: one story sequence across your home and the Internet Cafe. */
export const STORY = [
  { scene: 'home', banner: 'Chapter 2: End of the Week', speaker: 'Ate Bea',
    text: "Hmm, that one looks off. Let's check it at the Internet Cafe." },
  { scene: 'cafe-meet', banner: 'Chapter 3: Internet Cafe', speaker: 'Kuya Jun',
    text: "Welcome to my Internet Cafe! I'm Kuya Jun. Those texts and emails on the desk are the ones you got, right? Let's read them like a detective." },
  { scene: 'cafe-list', banner: 'Chapter 3: Internet Cafe', speaker: 'Kuya Jun',
    text: "Here's my red-flag checklist: suspicious sender, urgency, a too-good-to-be-true offer, bad grammar, and a mismatched link." },
];

export const TRACE_LINE = 'I traced all those fake messages to one sender name: Mr. Phish. Remember that name.';

export const EVIDENCE = ['Emails', "'Welcome gift' texts", "'Suspended' texts"];

/** Display-mode checklist (3-4), with a one-line example for each. */
export const CHECKLIST_DISPLAY = [
  { label: 'Suspicious sender', example: '"alerts@safebank-verify.xyz" is not SafeBank.' },
  { label: 'Urgency', example: '"Act within 24 hours or else!"' },
  { label: 'Too-good-to-be-true offer', example: '"You won a free phone! Claim now."' },
  { label: 'Bad grammar', example: '"Kindly verify you\'re account."' },
  { label: 'Mismatched link', example: 'The button says SafeBank, the link goes somewhere else.' },
];

/** Gameplay-mode checklist (3-6). */
export const FLAGS = [
  { id: 'sender', label: 'Suspicious sender' },
  { id: 'deadline', label: 'Threatening deadline' },
  { id: 'grammar', label: 'Bad grammar' },
  { id: 'link', label: 'Mismatched link' },
];

export const PHISH_HOWTO = {
  title: 'How to Play',
  subtitle: 'Be a phishing detective',
  steps: [
    { icon: 'mail', title: 'Inspect the email', text: 'Tap the suspicious parts: the sender, the link and the deadline.' },
    { icon: 'chat', title: 'Check the SMS', text: 'Sort the real and fake messages. Careful, one of them is real!' },
    { icon: 'link', title: 'Check the link', text: 'Read the URL carefully, then choose Safe or Unsafe.' },
  ],
};

/**
 * 3-7 link set. `mark` = [start, end) of the characters to underline when the player gets it wrong.
 * `why` is the caption after a wrong answer; `lesson` feeds the results explanation.
 */
export const LINKS = [
  { url: 'https://www.safebank.com/login', safe: true, mark: [12, 24],
    why: 'This is the real safebank.com address. Every letter checks out.',
    lesson: "'safebank.com' was the real site. Read carefully, but real addresses are safe to trust." },
  { url: 'http://safebank-verify.xyz/login', safe: false, mark: [7, 26],
    why: 'That is safebank-verify.xyz, not safebank.com!',
    lesson: "The link said 'safebank-verify.xyz', which is not safebank.com. Scammers add extra words to look official. Don't click, report it, and verify through the official channel." },
  { url: 'https://www.paypa1.com/login', safe: false, mark: [17, 18],
    why: "That's a number 1, not an l!",
    lesson: "The link said 'paypa1.com' with a number 1 instead of an L. Scammers rely on you reading fast. Don't click, report it, and verify through the official channel." },
  { url: 'https://www.paypal.com/help', safe: true, mark: [12, 22],
    why: 'This one is the real paypal.com. Every letter checks out.',
    lesson: "'paypal.com' was the real site. Read carefully, but real addresses are safe to trust." },
  { url: 'https://www.safeb4nk.com/free-gift', safe: false, mark: [17, 18],
    why: "That's a number 4, not an a! And a free gift is too good to be true.",
    lesson: "The link said 'safeb4nk.com' with a 4 instead of an A, and promised a free gift. Don't click, report it, and verify through the official channel." },
  { url: 'https://shop.safebank.com/orders', safe: true, mark: [8, 25],
    why: '"shop." is part of safebank.com, so this one is real.',
    lesson: "'shop.safebank.com' was real: 'shop.' sits in front of the true safebank.com name. Read the part just before .com." },
];

/** Stars: 3 = all four flags and 5+ links right; 2 = 3+ flags and 4+ links; otherwise 1. */
export function rateCafe({ flags, links }) {
  const right = links.filter((l) => l.correct).length;
  const n = flags.length;
  const stars = n === 4 && right >= 5 ? 3 : n >= 3 && right >= 4 ? 2 : 1;
  return { stars, right };
}

/** "Before you start" guide: the same rules as rateCafe (4 red flags in the email, 6 links to judge). */
export const CAFE_RULES = [
  { stars: 3, label: 'All 4 flags, 5+ links right' },
  { stars: 2, label: '3+ flags, 4+ links right' },
  { stars: 1, label: 'Fewer than that' },
];
export const CAFE_NOTE = 'Flags are the red flags you spot in the email. Links are the links you judge correctly.';

export const xpForCafe = (stars) => stars * 20;

export function explainCafe({ flags, links }) {
  const lastWrong = [...links].reverse().find((l) => !l.correct);
  if (lastWrong) return LINKS[lastWrong.i].lesson;
  const missed = FLAGS.filter((f) => !flags.includes(f.id)).map((f) => f.label.toLowerCase());
  if (missed.length) return `You missed the ${missed.join(' and ')} in the email. Next time, check the sender, the deadline, the spelling and where the link really goes.`;
  return 'You spotted every red flag. Remember: pause, read slowly, and verify through the official channel.';
}
