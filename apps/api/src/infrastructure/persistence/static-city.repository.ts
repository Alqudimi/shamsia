import { CITY_CODES, type City } from '@shamsia/shared';
import { CityProfileEntity } from '../../domain/entities/city';
import type { CityRepository } from '../../domain/repositories/city-repository';

/**
 * مستودع المدن الثابت — بيانات الإشعاع المرجعية لا تتغير أثناء التشغيل،
 * لذا تُقدَّم مباشرة من جدول الثوابت المشتركة (موسومة DEMO) دون قاعدة بيانات.
 * عند وصول بيانات معتمدة من شركاء يُستبدل هذا المحول بمحول SQLite دون
 * تغيير أي حالة استخدام.
 */
export class StaticCityRepository implements CityRepository {
  private readonly cache = new Map<string, CityProfileEntity>();

  async findById(city: City): Promise<CityProfileEntity | null> {
    if (!(CITY_CODES as readonly string[]).includes(city)) {
      return null;
    }
    const cached = this.cache.get(city);
    if (cached) {
      return cached;
    }
    const entity = CityProfileEntity.fromConstants(city);
    this.cache.set(city, entity);
    return entity;
  }

  async list(): Promise<readonly CityProfileEntity[]> {
    return CITY_CODES.map((city) => CityProfileEntity.fromConstants(city));
  }
}
