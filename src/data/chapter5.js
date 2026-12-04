/* Chapter 5: Bank — saving goals and account security. Content and tuning in one place. */

export const CHAPTER5_TITLE = 'Chapter 5: Bank';

export const WELCOME_LINE = 'Welcome to Brightville Bank! Ate Bea says you are ready to open an account. I will help you set up a savings plan and keep your account safe.';
export const RULES_LINE = 'Remember! Bank staff will never ask for your OTP. Never share it with anyone, even if they sound official.';

/** Right-hand panel of each bank scene. */
export const PANELS = {
  welcome: { small: 'Today at the bank', rows: [{ icon: 'piggy', text: 'Savings plan' }, { icon: 'shield', text: 'Account security' }] },
  rules: { title: 'Bank Rules', rows: [{ icon: 'shield', text: 'Never share your OTP' }, { icon: 'shield', text: 'Account security' }] },
};

export const BANK_HOWTO = {
  title: 'How to Play',
  subtitle: 'Save it, protect it',
  steps: [
    { icon: 'piggy', title: 'Set a savings goal', text: 'Pick a goal and a weekly amount. See what skipping a week does.' },
    { icon: 'lock', title: 'Build a password', text: 'Make it strong and watch the meter. Then turn on 2-step verification.' },
    { icon: 'shield', title: 'Guard your OTP', text: 'Never share your OTP, even with bank staff. Then pick the best password.' },
  ],
};

/* ---------- 5-4 Saving ---------- */
export const WEEKS = 4;
export const GOALS = [
  { id: 'emergency', label: 'Emergency fund', target: 400 },
  { id: 'phone', label: 'New phone', target: 800 },
  { id: 'trip', label: 'Trip', target: 600 },
];
export const WEEKLY = { min: 0, max: 200, step: 25, start: 100 };

/* ---------- 5-5 Security ---------- */
export const START_PASSWORD = 'Brightville123';
const COMMON = ['brightville', 'password', '123456', 'qwerty', 'abc123', 'iloveyou', '111111', 'letmein'];

export function checkPassword(pw) {
  const rules = {
    length: pw.length >= 12,
    symbol: /[^A-Za-z0-9]/.test(pw),
    common: pw.length > 0 && !COMMON.some((w) => pw.toLowerCase().includes(w)),
  };
  const met = Object.values(rules).filter(Boolean).length;
  return { rules, met, strength: met === 3 ? 'Strong' : met === 2 ? 'Okay' : 'Weak' };
}

/** Ms. Carla's hint for the most important thing still missing (null when everything passes). */
export function securityHint({ rules }, twoStep, otp) {
  if (!rules.common) return 'Too easy to guess. Try a longer passphrase.';
  if (!rules.length) return 'Make it longer: at least 12 characters.';
  if (!rules.symbol) return 'Add a symbol, like ! or #.';
  if (!twoStep) return 'Strong password! Now turn on 2-step verification.';
  if (!otp) return 'Last one: promise to never share your OTP.';
  return null;
}

export const BANK_XP = 60;
export const BANK_BADGE = 'Smart Saver';
export const EXPLAIN_BANK = 'You set a saving goal, built a strong password and kept your OTP private. That keeps your money safe.';

/** 3 stars: goal reached and the password passed on the first Check; 2: one of those; 1: finished. */
export const rateBank = ({ goalFirstTry, securityFirstTry }) => 1 + Number(goalFirstTry) + Number(securityFirstTry);

/** "Before you start" guide: the same rules as rateBank. */
export const BANK_RULES = [
  { stars: 3, label: 'Both right on the first try' },
  { stars: 2, label: 'One right on the first try' },
  { stars: 1, label: 'Neither on the first try' },
];
export const BANK_NOTE = 'The two checks: reaching your savings goal and making a strong password, each on your first Check.';
