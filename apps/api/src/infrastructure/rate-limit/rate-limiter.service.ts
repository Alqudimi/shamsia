import { Injectable } from '@nestjs/common';
import { TokenBucket } from './token-bucket';

/**
 * خدمة حدود المعدل — دلو مستقل لكل مفتاح (عادة عنوان IP)،
 * يُنشأ عند أول طلب ويُعاد ملؤه تلقائيًا مع الزمن.
 */
@Injectable()
export class RateLimiterService {
  private readonly buckets = new Map<string, TokenBucket>();

  constructor(
    private readonly capacity = 5,
    private readonly refillPerMinute = 3,
  ) {}

  consume(key: string): { allowed: boolean; retryAfterSeconds: number } {
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = new TokenBucket(this.capacity, this.refillPerMinute);
      this.buckets.set(key, bucket);
    }
    const result = bucket.consume();
    return { allowed: result.allowed, retryAfterSeconds: result.retryAfterSeconds };
  }
}
