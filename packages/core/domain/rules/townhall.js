/* Chapter 6: Payslip. Client-reported: the server cannot verify the mistake count. */
export const PAYSLIP_XP = 60;
export const PAYSLIP_BADGES = Object.freeze(['Tax Aware', 'Bookkeeper']);

/**
 * The Payslip screen has no hard maximum: a timeout adds one and every click on a wrong answer adds one,
 * even the same wrong answer twice. Any count of 3 or more scores 1 star, so the client clamps to this
 * bound before sending and the server rejects anything above it.
 */
export const MAX_PAYSLIP_MISTAKES = 99;

/** 3 stars with no mistakes, 2 with up to two, otherwise 1. */
export const ratePayslip = (mistakes) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);
