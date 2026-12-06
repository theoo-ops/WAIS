/*
 * Request shapes. zod checks the SHAPE (types, keys, ranges); the core checks the MEANING (affordable,
 * replayable, unlocked). Every object is strict: a client that sends stars, xp, badges, wallet, spent, or any
 * password / OTP field gets a 422, so none of those can be stored or logged by accident.
 */
import { z } from 'zod';
import {
  AVATARS, ENVELOPE_IDS, FLAG_IDS, LINKS_SAFE, MAX_DROPS, MAX_PAYSLIP_MISTAKES, NAME_MAX, NEEDS, PLACE_ORDER, SHOPS, WANT_IDS, WEEK,
} from '@wais/core';

const count = (max) => z.number().int().min(0).max(max);
const pesos = z.number().int().min(0).max(1_000_000);

export const playerIdParam = z.object({ id: z.uuid() });
export const placeParam = z.enum(PLACE_ORDER);

export const createPlayerBody = z.object({
  name: z.string().trim().min(1).max(NAME_MAX), // same limit as the client input and the DB check
  avatar: z.enum(AVATARS),
}).strict();

export const importBody = z.object({
  // The pre-backend save as it sat in localStorage ("wais-save-v1"). The core migrates and validates every field.
  save: z.record(z.string(), z.unknown()),
}).strict();

export const resultBodies = {
  grocery: z.object({
    caught: z.object(Object.fromEntries(NEEDS.map((n) => [n.id, count(n.need)]))).strict(),
    wants: z.array(z.enum(WANT_IDS)).max(MAX_DROPS),
  }).strict(),
  home: z.object({
    start: z.object(Object.fromEntries(ENVELOPE_IDS.map((id) => [id, pesos]))).strict(),
    choices: z.array(z.enum(ENVELOPE_IDS).nullable()).length(WEEK.length),
  }).strict(),
  cafe: z.object({
    flags: z.array(z.enum(FLAG_IDS)).max(FLAG_IDS.length),
    links: z.array(z.object({ i: count(LINKS_SAFE.length - 1), saysSafe: z.boolean() }).strict()).length(LINKS_SAFE.length),
  }).strict(),
  mall: z.object({ shop: z.enum(SHOPS) }).strict(),
  bank: z.object({ goalFirstTry: z.boolean(), securityFirstTry: z.boolean() }).strict(),
  townhall: z.object({ mistakes: count(MAX_PAYSLIP_MISTAKES), timedOut: z.boolean().optional() }).strict(),
};
