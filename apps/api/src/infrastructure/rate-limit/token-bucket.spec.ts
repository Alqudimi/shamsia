import { describe, expect, it } from 'vitest';
import { TokenBucket } from './token-bucket';

/** ساعة زمنية يدوية لمحاكاة مرور الوقت دون انتظار حقيقي. */
function manualClock(): { now: () => number; advance: (ms: number) => void } {
  let current = 1_000_000;
  return {
    now: () => current,
    advance: (ms: number) => {
      current += ms;
    },
  };
}

describe('دلو الرموز لحدود المعدل', () => {
  it('يسمح بالانفجار حتى السعة ثم يمنع', () => {
    const clock = manualClock();
    const bucket = new TokenBucket(3, 3, clock.now);
    expect(bucket.consume().allowed).toBe(true);
    expect(bucket.consume().allowed).toBe(true);
    expect(bucket.consume().allowed).toBe(true);
    const blocked = bucket.consume();
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('يعيد الملء تدريجيًا مع مرور الوقت', () => {
    const clock = manualClock();
    const bucket = new TokenBucket(2, 6, clock.now); // رمز كل 10 ثوانٍ
    bucket.consume();
    bucket.consume();
    expect(bucket.consume().allowed).toBe(false);
    clock.advance(10_000); // رمز واحد مستعاد
    expect(bucket.consume().allowed).toBe(true);
    expect(bucket.consume().allowed).toBe(false);
  });

  it('لا يتجاوز الملء السعة القصوى مهما طال الزمن', () => {
    const clock = manualClock();
    const bucket = new TokenBucket(2, 60, clock.now);
    clock.advance(3_600_000); // ساعة كاملة
    expect(bucket.consume().allowed).toBe(true);
    expect(bucket.consume().allowed).toBe(true);
    expect(bucket.consume().allowed).toBe(false);
  });

  it('يحسب زمن إعادة المحاولة من المعدل المتبقي', () => {
    const clock = manualClock();
    const bucket = new TokenBucket(1, 12, clock.now); // رمز كل 5 ثوانٍ
    bucket.consume();
    const blocked = bucket.consume();
    expect(blocked.retryAfterSeconds).toBe(5);
  });
});
