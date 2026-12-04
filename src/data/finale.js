/* Finale: The Final Scam — one last phishing text, then Brightville celebrates. Content in one place. */

export const FINALE_TITLE = 'Finale: The Final Scam';
export const CELEBRATE_TITLE = 'Finale: Brightville Celebrates';
/** Lines that mention the player take their saved name (falls back to "Player" if none was entered). */
export const playerName = (player) => player?.name?.trim() || 'Player';
export const mapDone = (name) => `Congrats, ${name}! You're all done now`;

export const SMS = 'Suspicious login detected. Send your OTP to secure your savings.';
export const SENDER = '+63 912 000 1111';
export const LINK = 'http://brightbank-secure.xyz/otp';

/**
 * Finale-2 to Finale-10. speaker 'player' shows the saved player name. obj: the main object beside the character; objX: its left/right edges in stage px.
 * cx: the character's centre (% of stage width, from the brief). who: 'player' or 'kuya'. mood: the on-screen
 * character's face; call: the faces in the group-call panel.
 */
export const BEATS = [
  { speaker: 'player', obj: 'sms', mood: 'worried', objX: [403, 576], cx: 33,
    text: 'A text from my bank? "Suspicious login detected. Send your OTP to secure your savings." That sounds urgent...' },
  { speaker: 'player', obj: 'sender', mood: 'confused', objX: [394, 566], cx: 33,
    text: "Wait. First, check the sender. This isn't my bank's official number. Kuya Jun taught me this." },
  { speaker: 'player', obj: 'link', mood: 'serious', objX: [394, 566], cx: 33,
    text: "Now the link. It ends in .xyz instead of my bank's real website. That's a red flag." },
  { speaker: 'player', obj: 'rule', mood: 'serious', objX: [346, 672], cx: 30,
    text: 'Ms. Carla said bank staff will never ask for my OTP. Not even if they sound official.' },
  { speaker: 'player', obj: 'savings', mood: 'serious', objX: [365, 691], cx: 31,
    text: "My savings took a whole month to build. Scammers rush you so you panic. I won't move or spend anything." },
  { speaker: 'player', obj: 'app', mood: 'excited', objX: [413, 566], cx: 34,
    text: 'Nope! I checked the sender, the link, and the OTP rule. Then I verified in my bank app.' },
  { speaker: 'Ate Bea', obj: 'call', mood: 'smile', call: { kuya: 'serious', bea: 'worried' }, objX: [566, 912], cx: 46,
    text: 'Quick call! We both got that scary text too. Did you reply to it?' },
  { speaker: 'player', obj: 'reported+call', mood: 'excited', call: { kuya: 'happy', bea: 'happy' }, objX: [288, 912], cx: 21,
    text: 'Kuya Jun: Reported! I sent your screenshots to the bank. Mr. Phish is exposed, thanks to you.' },
  { speaker: 'Kuya Jun', obj: 'reported', mood: 'happy', objX: [557, 893], cx: 40, who: 'kuya',
    text: 'Reported! I sent your screenshots to the bank. Mr. Phish is exposed, thanks to you.' },
];

export const celebrateLine = (name) => `You did it, ${name}! You survived the month, built your savings, and didn't get scammed. Brightville is proud of you.`;

/** All eight badges across the game, in chapter order. */
export const ALL_BADGES = ['Smart Shopper', 'Budget Master', 'Phish Spotter', 'Scam Buster', 'Smart Saver', 'Secure Account', 'Tax Aware', 'Bookkeeper'];
const CHAPTERS = ['grocery', 'home', 'cafe', 'mall', 'bank', 'townhall'];

export function finalStats(game) {
  const stars = CHAPTERS.reduce((a, id) => a + (game.stars?.[id] || 0), 0);
  return {
    saved: 1500,
    scams: 4,
    accuracy: Math.round((stars / (CHAPTERS.length * 3)) * 100),
    badges: ALL_BADGES.filter((b) => game.badges?.includes(b)),
  };
}
