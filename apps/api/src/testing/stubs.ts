import type { Clock, IdGenerator, KeyHasher } from '../application/ports';

/** كعبات اختبار — ساعة ثابتة ومولد معرفات تسلسلي ومجزّأ مفتاح قابل للتوقع. */

export function fixedClock(iso: string): Clock {
  return {
    now: () => new Date(iso),
  };
}

export function sequenceIdGenerator(prefix = 'id'): {
  generator: IdGenerator;
  issued: string[];
} {
  const issued: string[] = [];
  const generator: IdGenerator = {
    next: () => {
      const id = `${prefix}-${issued.length + 1}`;
      issued.push(id);
      return id;
    },
  };
  return { generator, issued };
}

/** مجزّأ اختباري: تجزئة تعاقدية قصيرة تبقى 64 حرفًا لمطابقة قيد الكيان. */
export function stubKeyHasher(): KeyHasher {
  return {
    hash: (plaintext: string) => plaintext.split('').reduce((acc, ch) => acc + ch.charCodeAt(0).toString(16).padStart(2, '0'), '').padEnd(64, '0').slice(0, 64),
  };
}
