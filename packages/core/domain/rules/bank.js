/* Chapter 5: Bank. Client-reported: the server cannot verify the two first-try flags. */
export const BANK_XP = 60;
export const BANK_BADGE = 'Smart Saver';
export const SECURITY_BADGE = 'Secure Account';

/** 3 stars: goal reached and the password passed on the first Check; 2: one of those; 1: finished. */
export const rateBank = ({ goalFirstTry, securityFirstTry }) => 1 + Number(goalFirstTry) + Number(securityFirstTry);
