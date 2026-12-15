import { calculateSystemDesign, cityAr, type SizingInput, type SystemDesign } from '@shamsia/shared';
import { RecordNotFoundError } from '../../domain/errors';
import type { CityRepository } from '../../domain/repositories/city-repository';

export interface SizeSystemResult {
  readonly design: SystemDesign;
}

/**
 * حالة الاستخدام المحورية: تصميم نظام شمسي كامل من قائمة الأجهزة.
 * الرياضيات كلها في الحزمة المشتركة (calculateSystemDesign) —
 * هنا فقط يُجلب ملف المدينة ويُرفع الخطأ إلى 404 عند عدم وجودها.
 */
export class SizeSystemUseCase {
  constructor(private readonly deps: { cities: CityRepository }) {}

  async execute(input: SizingInput): Promise<SizeSystemResult> {
    const entity = await this.deps.cities.findById(input.city);
    if (!entity) {
      throw new RecordNotFoundError('المدينة');
    }
    // رياضيات التصميم نقية ومشتركة — تستخدم جدول المدينة من الثوابت المعتمدة نفسه.
    const design = calculateSystemDesign(input.city, input);
    return { design: { ...design, cityAr: cityAr(input.city) } };
  }
}
