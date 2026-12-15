import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CITY_CODES, CITY_NAMES_AR, formatYer, type City } from '@shamsia/shared';
import { MonthlySunChart } from '../components/MonthlySunChart';
import { ErrorView, LoadingView, SourceBadge } from '../components/StateViews';
import { api } from '../lib/api';
import { readCache, writeCache } from '../lib/cache';
import { useAsync } from '../lib/hooks';
import type { CityProfile, CitiesListResponse } from '@shamsia/shared';

/** الرئيسية: ملخص المدن + منحنى شهر مختار + دعوة إلى الحاسبة. */
export function Dashboard(): JSX.Element {
  const [selectedCity, setSelectedCity] = useState<City>('SANAA');

  const citiesResult = useAsync<CitiesListResponse>(async () => {
    const cached = readCache<CitiesListResponse>('cities');
    const response = await api.cities().catch(() => {
      if (cached) {
        return cached;
      }
      throw new Error('تعذر جلب المدن — تحقق من اتصالك');
    });
    writeCache('cities', response);
    return response;
  });

  const profileResult = useAsync<CityProfile>(async () => {
    const key = `city:${selectedCity}`;
    const cached = readCache<CityProfile>(key);
    const response = await api.city(selectedCity).catch(() => {
      if (cached) {
        return cached;
      }
      throw new Error('تعذر جلب ملف المدينة — آخر نسخة مخزنة غير متاحة');
    });
    writeCache(key, response);
    return response;
  });

  const topCities = useMemo(() => {
    const list = citiesResult.data?.cities ?? [];
    return [...list].sort((a, b) => b.annualAvgPeakSunHours - a.annualAvgPeakSunHours).slice(0, 4);
  }, [citiesResult.data]);

  return (
    <div>
      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">أشمس مدن اليمن (متوسط سنوي)</h2>
          <SourceBadge source="DEMO" />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {topCities.map((city) => (
            <button
              key={city.city}
              type="button"
              onClick={() => setSelectedCity(city.city)}
              className={`rounded-xl border p-3 text-right transition ${
                selectedCity === city.city
                  ? 'border-sun-400/60 bg-sun-400/10'
                  : 'border-white/10 bg-night-900/60 hover:bg-white/5'
              }`}
            >
              <p className="text-xs text-slate-400">{CITY_NAMES_AR[city.city]}</p>
              <p className="mt-1 text-lg font-bold text-sun-300">{city.annualAvgPeakSunHours.toFixed(2)}</p>
              <p className="text-[10px] text-slate-500">ك.و.س/م²/يوم</p>
            </button>
          ))}
        </div>
        {citiesResult.state === 'loading' ? <LoadingView /> : null}
        {citiesResult.state === 'error' ? (
          <ErrorView message={citiesResult.error ?? ''} onRetry={citiesResult.reload} />
        ) : null}
      </section>

      <section className="card mt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">منحنى الإشعاع الشهري</h2>
          <select
            aria-label="اختيار المدينة"
            className="select-input w-36"
            value={selectedCity}
            onChange={(event) => setSelectedCity(event.target.value as City)}
          >
            {CITY_CODES.map((city) => (
              <option key={city} value={city}>
                {CITY_NAMES_AR[city]}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3">
          {profileResult.state === 'loading' ? <LoadingView /> : null}
          {profileResult.state === 'error' ? (
            <ErrorView message={profileResult.error ?? ''} onRetry={profileResult.reload} />
          ) : null}
          {profileResult.data ? (
            <>
              <MonthlySunChart monthlyPeakSunHours={profileResult.data.monthlyPeakSunHours} />
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-white/10 bg-night-900/60 p-2">
                  <p className="text-slate-400">متوسط ساعات كهرباء الشبكة</p>
                  <p className="mt-0.5 font-bold">{profileResult.data.gridHoursPerDay} ساعة/يوم</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-night-900/60 p-2">
                  <p className="text-slate-400">كلفة كيلوواط الديزل التقديرية</p>
                  <p className="mt-0.5 font-bold">{formatYer(profileResult.data.dieselYerPerKwh)}</p>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </section>

      <section className="card mt-4 border-sun-500/30">
        <h2 className="text-sm font-bold">جاهز تصمّم نظامك؟</h2>
        <p className="mt-1 text-xs text-slate-400">
          أدخل أجهزتك الفعلية وعددها وساعات تشغيلها، وسيحسب محرك «شمسية» الألواح والبطارية والعاكس والتكلفة — على جهازك مباشرة، حتى دون اتصال.
        </p>
        <Link
          to="/size"
          className="mt-3 inline-block rounded-xl bg-sun-500 px-5 py-2 text-sm font-bold text-night-900 hover:bg-sun-400"
        >
          افتح الحاسبة
        </Link>
      </section>
    </div>
  );
}
