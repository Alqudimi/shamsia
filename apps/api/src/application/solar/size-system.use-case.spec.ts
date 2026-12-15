import { describe, expect, it } from 'vitest';
import { SizeSystemUseCase } from './size-system.use-case';
import { ListCitiesUseCase } from './list-cities.use-case';
import { GetCityUseCase } from './get-city.use-case';
import { StaticCityRepository } from '../../infrastructure/persistence/static-city.repository';
import { fixedClock } from '../../testing/stubs';
import { RecordNotFoundError } from '../../domain/errors';

const cities = new StaticCityRepository();
const clock = fixedClock('2026-12-15T09:00:00.000Z');

describe('حالات استخدام الشمس', () => {
  it('تصمم نظامًا كاملًا لمدينة موجودة', async () => {
    const useCase = new SizeSystemUseCase({ cities });
    const result = await useCase.execute({
      city: 'SANAA',
      appliances: [
        { applianceId: 'bulb-led', count: 4, hoursPerDay: 5 },
        { applianceId: 'fridge', count: 1, hoursPerDay: 8 },
      ],
      autonomyDays: 1,
      panelWatt: 550,
      batteryType: 'LITHIUM',
    });
    expect(result.design.city).toBe('SANAA');
    expect(result.design.cityAr).toBe('صنعاء');
    expect(result.design.panelCount).toBeGreaterThanOrEqual(1);
    expect(result.design.cost.totalYer).toBeGreaterThan(0);
    expect(result.design.dataSource).toBe('DEMO');
    expect(result.design.monthlyGenerationKwh).toHaveLength(12);
  });

  it('ترفع خطأ 404 لمدينة غير موجودة عبر المستودع', async () => {
    const useCase = new SizeSystemUseCase({ cities });
    await expect(
      useCase.execute({
        city: 'CAIRO' as never,
        appliances: [{ applianceId: 'bulb-led', count: 1, hoursPerDay: 5 }],
        autonomyDays: 1,
        panelWatt: 550,
        batteryType: 'LITHIUM',
      }),
    ).rejects.toThrow(RecordNotFoundError);
  });

  it('تعرض قائمة المدن بترتيب الثوابت ومتوسطات سنوية', async () => {
    const useCase = new ListCitiesUseCase({ cities, clock });
    const result = await useCase.execute();
    expect(result.response.cities.length).toBe(11);
    expect(result.response.cities[0].city).toBe('SANAA');
    expect(result.response.cities[0].annualAvgPeakSunHours).toBeGreaterThan(5);
    expect(result.response.generatedAt).toBe('2026-12-15T09:00:00.000Z');
  });

  it('تعيد ملف مدينة كاملًا بـ 12 شهرًا', async () => {
    const useCase = new GetCityUseCase({ cities });
    const profile = await useCase.execute('SEIYUN');
    expect(profile.monthlyPeakSunHours).toHaveLength(12);
    expect(profile.nameAr).toBe('سيئون');
    expect(profile.dataSource).toBe('DEMO');
  });
});
