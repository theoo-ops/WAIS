/**
 * Outbound port: the current time. Injected so the 24-hour welcome-back rule and timestamps are testable.
 *
 * @typedef {object} Clock
 * @property {() => number} now  Milliseconds since the Unix epoch.
 */
export const CLOCK = Object.freeze({ name: 'Clock', methods: ['now'] });
