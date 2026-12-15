import { MAX_DAILY_ENERGY_KWH } from '@shamsia/shared';
import { ValidationError } from '../errors';

/**
 * كائن قيمة: طاقة يومية بالكيلوواط ساعة — يمنع القيم المنفلتة
 * من الدخول إلى النطاق منذ لحظة الإنشاء.
 */
export class DailyEnergy {
  private constructor(readonly kwh: number) {}

  static fromKwh(value: number): DailyEnergy {
    if (!Number.isFinite(value) || value <= 0) {
      throw new ValidationError('الطاقة اليومية يجب أن تكون رقمًا موجبًا');
    }
    if (value > MAX_DAILY_ENERGY_KWH) {
      throw new ValidationError(
        `الطاقة اليومية تتجاوز الحد الأعلى المسموح (${MAX_DAILY_ENERGY_KWH} ك.و.س)`,
      );
    }
    return new DailyEnergy(value);
  }

  toWh(): number {
    return this.kwh * 1000;
  }
}
