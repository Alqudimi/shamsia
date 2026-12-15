/** تخزين مؤقت محلي فوق localStorage — يبقي آخر بيانات ناجحة متاحة دون اتصال. */

const PREFIX = 'shamsia:';

export function readCache<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeCache(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // التخزين ممتلئ أو محجوب — التجربة تعمل بلا تخزين مؤقت.
  }
}
