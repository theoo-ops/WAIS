/* Chapter 6: Payslip — reading a payslip at the Town Hall office. Content and tuning in one place. */

export const CHAPTER6_TITLE = 'Chapter 6: Office';

export const OFFICE_LINE = 'Your first salary is here! It looks smaller than you expected. Let have a look on why is that.';

export const HR_PANEL = { small: 'Today at HR', rows: [{ icon: 'doc', text: 'Your payslip' }, { icon: 'shield', text: 'Deductions' }] };

export const PAYSLIP_HOWTO = {
  title: 'How to Play',
  subtitle: 'Payslip day',
  steps: [
    { icon: 'doc', title: 'Read the payslip', text: 'Open it. See gross pay, deductions and net pay.' },
    { icon: 'goRight', title: 'Match deductions', text: 'Drag each deduction to what it pays for.' },
    { icon: 'checkCircle', title: 'Pick take-home pay', text: 'Which number do you actually keep?' },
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
