import type { City } from '@shamsia/shared';
import type { CityProfileEntity } from '../entities/city';

/** منفذ مستودع المدن — البيانات المرجعية الثابتة تُقدَّم عبر محول واحد. */
export interface CityRepository {
  findById(city: City): Promise<CityProfileEntity | null>;
  list(): Promise<readonly CityProfileEntity[]>;
}
