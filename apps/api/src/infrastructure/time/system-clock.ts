import type { Clock } from '../../application/ports';

/** ساعة النظام — المنفذ الوحيد الذي يعرف الوقت الحقيقي داخل النطاق. */
export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
