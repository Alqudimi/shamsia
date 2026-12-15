import {
  MONTH_CODES,
  MONTH_NAMES_AR,
  annualAvgPeakSunHours,
  cityAr,
  type CityProfile,
} from '@shamsia/shared';
import { RecordNotFoundError } from '../../domain/errors';
import type { CityProfileEntity } from '../../domain/entities/city';
import type { CityRepository } from '../../domain/repositories/city-repository';

/** ملف مدينة كامل: منحنى الإشعاع الشهري وبيانات الشبكة والديزل. */
export class GetCityUseCase {
  constructor(private readonly deps: { cities: CityRepository }) {}

  async execute(city: string): Promise<CityProfile> {
    const entity = await this.deps.cities.findById(city as CityProfileEntity['city']);
    if (!entity) {
      throw new RecordNotFoundError('المدينة');
    }
    return toCityProfile(entity);
  }
}

export function toCityProfile(entity: CityProfileEntity): CityProfile {
  return {
    city: entity.city,
    nameAr: cityAr(entity.city),
    monthlyPeakSunHours: [...entity.monthlyPeakSunHours],
    annualAvgPeakSunHours: annualAvgPeakSunHours(entity.monthlyPeakSunHours),
    gridHoursPerDay: entity.gridHoursPerDay,
    dieselYerPerKwh: entity.dieselYerPerKwh,
    dataSource: 'DEMO',
  };
}

/** تسميات الشهور العربية بترتيب الثوابت — أداة مشتركة للرسوم. */
export function monthLabelsAr(): readonly string[] {
  return MONTH_CODES.map((code) => MONTH_NAMES_AR[code]);
}
