import { randomUUID } from 'node:crypto';
import type { IdGenerator } from '../../application/ports';

/** مولد معرفات بمعيار UUID. */
export class CryptoIdGenerator implements IdGenerator {
  next(): string {
    return randomUUID();
  }
}
