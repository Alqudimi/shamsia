/**
 * دلو الرموز (Token Bucket) — خوارزمية حدود المعدل:
 * الدلو يسع capacity رمزًا ويُعاد ملؤه بمعدل ثابت، والانفجار القصير مسموح.
 */
export interface ConsumeResult {
  readonly allowed: boolean;
  readonly remainingTokens: number;
  readonly retryAfterSeconds: number;
}

export class TokenBucket {
  private tokens: number;
  private lastRefillAt: number;

  constructor(
    private readonly capacity: number,
    private readonly refillPerMinute: number,
    private readonly nowMs: () => number = () => Date.now(),
  ) {
    this.tokens = capacity;
    this.lastRefillAt = nowMs();
  }

  consume(amount = 1): ConsumeResult {
    this.refill();
    if (this.tokens >= amount) {
      this.tokens -= amount;
      return { allowed: true, remainingTokens: this.tokens, retryAfterSeconds: 0 };
    }
    const missing = amount - this.tokens;
    const secondsPerToken = 60 / this.refillPerMinute;
    return {
      allowed: false,
      remainingTokens: this.tokens,
      retryAfterSeconds: Math.max(1, Math.ceil(missing * secondsPerToken)),
    };
  }

  private refill(): void {
    const now = this.nowMs();
    const elapsedMinutes = (now - this.lastRefillAt) / 60_000;
    if (elapsedMinutes <= 0) {
      return;
    }
    this.tokens = Math.min(this.capacity, this.tokens + elapsedMinutes * this.refillPerMinute);
    this.lastRefillAt = now;
  }
}
