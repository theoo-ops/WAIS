import { randomUUID } from 'node:crypto';

/** IdGenerator port on Node's crypto.randomUUID (RFC 4122 v4). */
export class UuidGenerator {
  newId() { return randomUUID(); }
}
