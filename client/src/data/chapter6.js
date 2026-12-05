/* Chapter 6: Payslip — reading a payslip at the Town Hall office. UI copy; XP, badges and scoring live in
   @wais/core (packages/core/domain/rules/townhall.js). */
import { MAX_PAYSLIP_MISTAKES, PAYSLIP_BADGES, PAYSLIP_XP, ratePayslip } from '@wais/core';

export { MAX_PAYSLIP_MISTAKES, PAYSLIP_BADGES, PAYSLIP_XP, ratePayslip };

export const CHAPTER6_TITLE = 'Chapter 6: Office';

export const OFFICE_LINE = 'Your first salary is here! It looks smaller than you expected. Let have a look on why is that.';

export const HR_PANEL = { small: 'Today at HR', rows: [{ icon: 'doc', text: 'Your payslip' }, { icon: 'shield', text: 'Deductions' }] };

export const PAYSLIP_HOWTO = {
  title: 'How to Play',
  subtitle: 'Payslip & Tax Rush',
  steps: [
    { icon: 'doc', title: 'Read the table', text: 'Check the PH contribution table for SSS, PhilHealth, Pag-IBIG and Tax.' },
    { icon: 'peso', title: 'Beat the timer', text: 'Read your ₱20,000 payslip line by line before time runs out. Pause if you need to.' },
    { icon: 'checkCircle', title: 'Pick take-home pay', text: 'Check the payslip and choose your final net pay.' },
  ],
};

/*
 * Simplified PH payroll for Chapter 6 (employee share only):
 *   SSS 5% of salary, PhilHealth 2.5% (the employer pays the other 2.5%), Pag-IBIG 2% capped at ₱200.
 *   Taxable income = salary − SSS − PhilHealth − Pag-IBIG.
 *   Withholding tax (TRAIN Law, monthly): ₱0 up to ₱20,833; 15% of the excess above ₱20,833 (up to ₱33,332).
 */
export const TAX_FREE_UP_TO = 20833;
const payroll = (salary) => {
  const sss = salary * 0.05;
  const philhealth = salary * 0.025;
  const pagibig = Math.min(200, salary * 0.02);
  const taxable = salary - sss - philhealth - pagibig;
  const tax = Math.round(Math.max(0, taxable - TAX_FREE_UP_TO) * 0.15 * 100) / 100;
  return { salary, sss, philhealth, pagibig, taxable, tax };
};

/** The reference table: three tax-free salaries and one (₱25,000) where income tax starts. */
export const CONTRIBUTION_TABLE = [10000, 15000, 20000, 25000].map(payroll);

/** This month's payslip: the story all five questions follow. */
export const PAYSLIP = payroll(20000);
export const GROSS = PAYSLIP.salary;
/** Each deduction and the purpose it pays for. */
export const DEDUCTIONS = [
  { id: 'sss', label: 'SSS', amount: PAYSLIP.sss, zone: 'pension' },
  { id: 'philhealth', label: 'PhilHealth', amount: PAYSLIP.philhealth, zone: 'health' },
  { id: 'pagibig', label: 'Pag-IBIG', amount: PAYSLIP.pagibig, zone: 'housing' },
  { id: 'tax', label: 'Withholding tax', amount: PAYSLIP.tax, zone: 'public' },
];
export const ZONES = [
  { id: 'pension', label: 'Pension & benefits' },
  { id: 'health', label: 'Health insurance' },
  { id: 'housing', label: 'Housing fund' },
  { id: 'public', label: 'Public services' },
];

export const PAYSLIP_SECONDS = 45;

const amounts = (...values) => values.map((v) => ({ value: v }));

/**
 * One payslip, read top to bottom (₱20,000 a month): SSS, PhilHealth, Pag-IBIG, why the tax is ₱0, then the net
 * pay (the final quiz below). Each question: prompt, choices ({ value, label? }), answer, and feedback lines.
 */
export const PAYDAY_QUESTIONS = [
  {
    label: 'SSS',
    purpose: 'Pension & benefits',
    prompt: `Your monthly salary is ₱20,000.`,
    ask: 'How much goes to SSS?',
    answer: PAYSLIP.sss,
    choices: amounts(500, 750, 1000, 1250),
    right: 'Correct! ₱1,000 goes to your pension and benefits.',
    hint: 'Not quite! Check the ₱20,000 row under SSS.',
  },
  {
    label: 'PhilHealth',
    purpose: 'Health insurance',
    prompt: 'Next line on your payslip.',
    ask: 'How much is your PhilHealth employee share?',
    answer: PAYSLIP.philhealth,
    choices: amounts(250, 375, 500, 1000),
    right: 'Correct! ₱500 is your share; your employer pays another ₱500.',
    hint: 'Not quite! The table shows your share only (the ₱20,000 row).',
  },
  {
    label: 'Pag-IBIG',
    purpose: 'Housing fund',
    prompt: 'Next line on your payslip.',
    ask: 'How much is deducted for Pag-IBIG?',
    answer: PAYSLIP.pagibig,
    choices: amounts(100, 200, 400, 500),
    right: 'Correct! Pag-IBIG takes ₱200, the employee cap.',
    hint: 'Not quite! Remember the Pag-IBIG cap.',
  },
  {
    label: 'Withholding tax',
    purpose: 'Public services',
    prompt: 'Your payslip shows ₱0 withholding tax.',
    ask: 'Why is your tax ₱0 at ₱20,000?',
    answer: 'exempt',
    choices: [
      { value: 'exempt', label: 'Taxable income ₱18,300 is under ₱20,833' },
      { value: 'young', label: 'Workers under 25 pay no income tax' },
      { value: 'sss', label: 'SSS already covers your tax' },
      { value: 'yearly', label: 'Tax is only taken once a year' },
    ],
    right: 'Correct! Up to ₱20,833 of taxable income a month is tax-free.',
    hint: 'Not quite! Look at the Taxable Income column for ₱20,000.',
  },
];

export const NET = GROSS - DEDUCTIONS.reduce((a, d) => a + d.amount, 0); // ₱18,300

export const HINTS = {
  sss: 'SSS saves for your pension and benefits.',
  philhealth: 'PhilHealth is health insurance.',
  pagibig: 'Pag-IBIG is the housing fund.',
  tax: 'Withholding tax pays for public services.',
};
export const QUIZ = [
  { value: GROSS, why: 'That is gross pay, before deductions.' },
  { value: NET, why: null },
  { value: GROSS - NET, why: 'That is the total taken out in deductions.' },
];

/** Pesos with thousands separators; centavos only when there are any (₱313.80). */
export const peso = (n) => `₱${n.toLocaleString('en-US', Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const EXPLAIN_PAYSLIP = 'You read your payslip, kept a ledger and learned why filing matters. Now you know where your pay goes.';

/** "Before you start" guide: the same rules as ratePayslip. */
export const PAYSLIP_RULES = [
  { stars: 3, label: '0 mistakes' },
  { stars: 2, label: '1 to 2 mistakes' },
  { stars: 1, label: '3 or more mistakes' },
  { stars: 0, label: 'Time runs out' },
];
