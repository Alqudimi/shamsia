import { CITY_PROFILES, type City, type SourceCode } from '@shamsia/shared';
import { ValidationError } from '../errors';

/** بيانات مدينة كما يتعامل معها النطاق — محقّقة عند الإنشاء. */
export interface CityProps {
  readonly city: City;
  readonly monthlyPeakSunHours: readonly number[];
  readonly gridHoursPerDay: number;
  readonly dieselYerPerKwh: number;
  readonly dataSource: SourceCode;
}

/** كيان مدينة — 12 شهرًا من ساعات الذروة الشمسية مع تحقق صارم. */
export class CityProfileEntity {
  private constructor(private readonly props: CityProps) {}

  static create(props: CityProps): CityProfileEntity {
    const monthly = props.monthlyPeakSunHours;
    if (monthly.length !== 12) {
      throw new ValidationError('بيانات المدينة يجب أن تضم 12 شهرًا بالضبط');
    }
    for (const psh of monthly) {
      if (!Number.isFinite(psh) || psh < 3 || psh > 8) {
        throw new ValidationError('ساعات الذروة الشهرية يجب أن تكون بين 3 و 8 ك.و.س/م²/يوم');
      }
    }
    if (
      !Number.isFinite(props.gridHoursPerDay) ||
      props.gridHoursPerDay < 0 ||
      props.gridHoursPerDay > 24
    ) {
      throw new ValidationError('ساعات الشبكة اليومية يجب أن تكون بين 0 و 24');
    }
    if (!Number.isFinite(props.dieselYerPerKwh) || props.dieselYerPerKwh <= 0) {
      throw new ValidationError('كلفة كيلوواط الديزل يجب أن تكون موجبة');
    }
    return new CityProfileEntity(props);
  }

  /** يبني المدينة من جدول الثوابت المشتركة (بيانات مرجعية ثابتة موسومة DEMO). */
  static fromConstants(city: City): CityProfileEntity {
    const profile = CITY_PROFILES[city];
    return CityProfileEntity.create({
      city,
      monthlyPeakSunHours: profile.monthlyPeakSunHours,
      gridHoursPerDay: profile.gridHoursPerDay,
      dieselYerPerKwh: profile.dieselYerPerKwh,
      dataSource: 'DEMO',
    });
  }

  get city(): City {
    return this.props.city;
  }

  get monthlyPeakSunHours(): readonly number[] {
    return this.props.monthlyPeakSunHours;
  }

  get gridHoursPerDay(): number {
    return this.props.gridHoursPerDay;
  }

  get dieselYerPerKwh(): number {
    return this.props.dieselYerPerKwh;
  }

  get dataSource(): SourceCode {
    return this.props.dataSource;
  }

  /** أدنى ساعات ذروة في السنة — شهر التصميم المرجعي. */
  designPeakSunHours(): number {
    return Math.min(...this.props.monthlyPeakSunHours);
  }
}
