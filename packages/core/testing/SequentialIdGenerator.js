/** An IdGenerator producing valid, predictable v4-shaped UUIDs: ...-000000000001, ...-000000000002, ... */
export class SequentialIdGenerator {
  #n = 0;
  newId() {
    this.#n += 1;
    return `00000000-0000-4000-8000-${String(this.#n).padStart(12, '0')}`;
  }
}
