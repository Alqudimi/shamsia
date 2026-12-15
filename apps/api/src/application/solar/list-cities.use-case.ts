import { CITY_CODES, annualAvgPeakSunHours, cityAr, type CitiesListResponse, type CitySummary } from '@shamsia/shared';
import type { CityRepository } from '../../domain/repositories/city-repository';
import type { Clock } from '../ports';

export interface ListCitiesResult {
  readonly response: CitiesListResponse;
}

/** قائمة المدن مع متوسط الإشعاع السنوي وبيانات الشبكة والديزل. */
export class ListCitiesUseCase {
  constructor(private readonly deps: { cities: CityRepository; clock: Clock }) {}

  async execute(): Promise<ListCitiesResult> {
    const entities = await this.deps.cities.list();
    const cities: CitySummary[] = entities.map((entity) => ({
      city: entity.city,
      nameAr: cityAr(entity.city),
      annualAvgPeakSunHours: annualAvgPeakSunHours(entity.monthlyPeakSunHours),
      gridHoursPerDay: entity.gridHoursPerDay,
      dieselYerPerKwh: entity.dieselYerPerKwh,
      dataSource: 'DEMO',
    }));
    return {
      response: {
        cities: sortCities(cities),
        generatedAt: this.deps.clock.now().toISOString(),
      },
    };
  }
}

/** ترتيب ثابت يتبع ترتيب الثوابت — يجعل الاستجابات حتمية قابلة للاختبار. */
function sortCities(cities: readonly CitySummary[]): CitySummary[] {
  return [...cities].sort(
    (a, b) => CITY_CODES.indexOf(a.city) - CITY_CODES.indexOf(b.city),
  );
}
