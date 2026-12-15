import { createHash } from 'node:crypto';
import type { KeyHasher } from '../../application/ports';

/** تجزئة SHA-256 لمفاتيح الشركاء — لا يُخزن المفتاح الصريح أبدًا. */
export class Sha256KeyHasher implements KeyHasher {
  hash(plaintext: string): string {
    return createHash('sha256').update(plaintext, 'utf8').digest('hex');
  }
}
