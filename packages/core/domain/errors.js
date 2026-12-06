/**
 * Domain errors. Inbound adapters map them by `code`:
 *   NOT_FOUND -> 404, PLACE_LOCKED / INVARIANT / CONFLICT -> 409, INVALID_INPUT -> 422.
 */
export class DomainError extends Error {
  /** @param {string} code @param {string} message @param {object} [details] */
  constructor(code, message, details) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}

/** The input breaks a rule of the game (bad shape, impossible run, out-of-range value). */
export class ValidationError extends DomainError {
  constructor(message, details) { super('INVALID_INPUT', message, details); }
}

/** No player (or no progress) with that id. */
export class NotFoundError extends DomainError {
  constructor(message = 'Player not found') { super('NOT_FOUND', message); }
}

/** The request did not prove it may act as this player (missing or wrong player token). */
export class UnauthorizedError extends DomainError {
  constructor(message = 'This player needs its token') { super('UNAUTHORIZED', message); }
}

/** A result was sent for a place the player has not unlocked yet. */
export class PlaceLockedError extends DomainError {
  constructor(place) { super('PLACE_LOCKED', `${place} is not unlocked yet`, { place }); }
}

/** The aggregate would end up in a state the game never allows (negative wallet, falling stars...). */
export class InvariantError extends DomainError {
  constructor(message, details) { super('INVARIANT', message, details); }
}

/** Someone else saved this progress first (optimistic concurrency on `version`). */
export class ConcurrencyError extends DomainError {
  constructor(message = 'Progress was changed by another request') { super('CONFLICT', message); }
}
