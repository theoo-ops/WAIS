/* Chapter 6: Payslip — reading a payslip at the Town Hall office. Content and tuning in one place. */

export const CHAPTER6_TITLE = 'Chapter 6: Office';

export const OFFICE_LINE = 'Your first salary is here! It looks smaller than you expected. Let have a look on why is that.';

export const HR_PANEL = { small: 'Today at HR', rows: [{ icon: 'doc', text: 'Your payslip' }, { icon: 'shield', text: 'Deductions' }] };

export const PAYSLIP_HOWTO = {
  title: 'How to Play',
  subtitle: 'Payslip & Tax Rush',
  steps: [
    { icon: 'doc', title: 'Read the table', text: 'Check the PH contribution table for SSS, PhilHealth, Pag-IBIG and Tax.' },
    { icon: 'peso', title: 'Beat the timer', text: 'Pick the right deduction amount for each salary before time runs out.' },
    { icon: 'checkCircle', title: 'Pick take-home pay', text: 'Check the payslip and choose your final net pay.' },
  ],
};

export const GROSS = 10000;
/** Each deduction and the purpose it pays for. */
export const DEDUCTIONS = [
  { id: 'sss', label: 'SSS', amount: 500, zone: 'pension' },
  { id: 'philhealth', label: 'PhilHealth', amount: 250, zone: 'health' },
  { id: 'pagibig', label: 'Pag-IBIG', amount: 200, zone: 'housing' },
  { id: 'tax', label: 'Withholding tax', amount: 350, zone: 'public' },
];
export const ZONES = [
  { id: 'pension', label: 'Pension & benefits' },
  { id: 'health', label: 'Health insurance' },
  { id: 'housing', label: 'Housing fund' },
  { id: 'public', label: 'Public services' },
];
/** Simplified 3-tier PH contribution table for Chapter 6. */
export const CONTRIBUTION_TABLE = [
  { salary: 10000, sss: 500, philhealth: 250, pagibig: 200, tax: 350 },
  { salary: 15000, sss: 750, philhealth: 375, pagibig: 200, tax: 500 },
  { salary: 20000, sss: 1000, philhealth: 500, pagibig: 200, tax: 850 },
];

export const PAYSLIP_SECONDS = 45;

/** Four table-lookup rounds covering SSS, PhilHealth, Pag-IBIG, and Withholding tax. */
export const PAYDAY_QUESTIONS = [
  {
    salary: 15000,
    field: 'philhealth',
    label: 'PhilHealth',
    purpose: 'Health insurance',
    answer: 375,
    choices: [250, 375, 500, 750],
  },
  {
    salary: 20000,
    field: 'sss',
    label: 'SSS',
    purpose: 'Pension & benefits',
    answer: 1000,
    choices: [500, 750, 850, 1000],
  },
  {
    salary: 20000,
    field: 'pagibig',
    label: 'Pag-IBIG',
    purpose: 'Housing fund',
    answer: 200,
    choices: [200, 350, 400, 500],
  },
  {
    salary: 15000,
    field: 'tax',
    label: 'Withholding tax',
    purpose: 'Public services',
    answer: 500,
    choices: [350, 500, 750, 850],
  },
];

export const NET = GROSS - DEDUCTIONS.reduce((a, d) => a + d.amount, 0); // 8,700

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

export const peso = (n) => `₱${n.toLocaleString('en-US')}`;

export const PAYSLIP_XP = 60;
export const PAYSLIP_BADGES = ['Tax Aware', 'Bookkeeper'];
export const EXPLAIN_PAYSLIP = 'You read your payslip, kept a ledger and learned why filing matters. Now you know where your pay goes.';

/** 3 stars with no mistakes, 2 with up to two, otherwise 1. */
export const ratePayslip = (mistakes) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);

/** "Before you start" guide: the same rules as ratePayslip. */
export const PAYSLIP_RULES = [
  { stars: 3, label: '0 mistakes' },
  { stars: 2, label: '1 to 2 mistakes' },
  { stars: 1, label: '3 or more mistakes' },
];
