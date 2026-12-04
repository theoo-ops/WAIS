/** A Clock that only moves when told to. */
export class FixedClock {
  constructor(start = Date.UTC(2026, 0, 1, 9, 0, 0)) { this.ms = start; }
  now() { return this.ms; }
  set(ms) { this.ms = ms; return this; }
  advance(ms) { this.ms += ms; return this; }
}
