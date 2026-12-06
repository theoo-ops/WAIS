import { DomainError } from '@wais/core';
import { ZodError } from 'zod';

/** Domain error codes -> HTTP status. */
export const STATUS_BY_CODE = Object.freeze({
  NOT_FOUND: 404,
  UNAUTHORIZED: 401,
  PLACE_LOCKED: 409,
  INVARIANT: 409,
  CONFLICT: 409,
  INVALID_INPUT: 422,
});

/** Thrown by the adapter itself (unknown route, bad path parameter). */
export class HttpError extends Error {
  constructor(status, code, message) { super(message); this.status = status; this.code = code; }
}

/** zod issues without the offending values, so nothing the client typed is echoed or logged. */
const issuesOf = (err) => err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));

/**
 * The error mapper: every failure becomes { error: { code, message, details? } } with the right status.
 * Unexpected errors are logged (message and stack only, never request bodies) and answered with a bare 500.
 */
export const errorMapper = (log) => (err, req, res, _next) => {
  if (res.headersSent) return;
  if (err instanceof ZodError) {
    res.status(422).json({ error: { code: 'INVALID_INPUT', message: 'The request is not valid', details: issuesOf(err) } });
    return;
  }
  if (err instanceof DomainError) {
    const status = STATUS_BY_CODE[err.code] ?? 500;
    res.status(status).json({ error: { code: err.code, message: err.message, ...(err.details ? { details: err.details } : {}) } });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'MALFORMED_JSON', message: 'The body is not valid JSON' } });
    return;
  }
  if (err?.type === 'entity.too.large') {
    res.status(413).json({ error: { code: 'TOO_LARGE', message: 'The body is too large' } });
    return;
  }
  log.error(`[api] ${req.method} ${req.route?.path ?? req.path}: ${err?.stack ?? err}`);
  res.status(500).json({ error: { code: 'INTERNAL', message: 'Something went wrong' } });
};
