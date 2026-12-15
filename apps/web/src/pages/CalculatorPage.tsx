import { useMemo, useState } from 'react';
import {
  APPLIANCES,
  APPLIANCE_CATEGORY_NAMES_AR,
  BATTERY_NAMES_AR,
  BATTERY_TYPES,
  CITY_CODES,
  CITY_NAMES_AR,
  PANEL_WATT_OPTIONS,
  calculateSystemDesign,
  type BatteryType,
  type City,
} from '@shamsia/shared';
import { ResultCard } from '../components/ResultCard';

interface UsageRow {
  count: number;
  hoursPerDay: number;
}

const DEFAULT_USAGE: Record<string, UsageRow> = {
  'bulb-led': { count: 4, hoursPerDay: 5 },
  fridge: { count: 1, hoursPerDay: 8 },
  'fan-ceiling': { count: 2, hoursPerDay: 6 },
  'tv-led': { count: 1, hoursPerDay: 5 },
  'wifi-router': { count: 1, hoursPerDay: 24 },
};

/**
 * حاسبة التصميم — تعمل بالكامل على الجهاز:
 * محرك التصميم والحمل الشمسي قادمان من الحزمة المشتركة دون أي نداء شبكة.
 */
export function CalculatorPage(): JSX.Element {
  const [city, setCity] = useState<City>('SANAA');
  const [usage, setUsage] = useState<Record<string, UsageRow>>(DEFAULT_USAGE);
  const [autonomyDays, setAutonomyDays] = useState(1);
  const [panelWatt, setPanelWatt] = useState<number>(550);
  const [batteryType, setBatteryType] = useState<BatteryType>('LITHIUM');

  const appliancesInput = useMemo(
    () =>
      APPLIANCES.filter((appliance) => (usage[appliance.id]?.count ?? 0) > 0).map((appliance) => ({
        applianceId: appliance.id,
        count: usage[appliance.id].count,
        hoursPerDay: usage[appliance.id].hoursPerDay,
      })),
    [usage],
  );

  const design = useMemo(() => {
    if (appliancesInput.length === 0) {
      return null;
    }
    try {
      return calculateSystemDesign(city, {
        city,
        appliances: appliancesInput,
        autonomyDays,
        panelWatt,
        batteryType,
      });
    } catch {
      return null;
    }
  }, [city, appliancesInput, autonomyDays, panelWatt, batteryType]);

  const categories = [...new Set(APPLIANCES.map((appliance) => appliance.category))];

  return (
    <div>
      <section className="card">
        <h2 className="text-sm font-bold">1) مدينتك وإعدادات النظام</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div>
            <label className="label-text" htmlFor="city">المدينة</label>
            <select
              id="city"
              className="select-input"
              value={city}
              onChange={(event) => setCity(event.target.value as City)}
            >
              {CITY_CODES.map((code) => (
                <option key={code} value={code}>{CITY_NAMES_AR[code]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="autonomy">أيام استقلالية (بطارية)</label>
            <select
              id="autonomy"
              className="select-input"
              value={autonomyDays}
              onChange={(event) => setAutonomyDays(Number(event.target.value))}
            >
              <option value={0}>بلا بطارية (نهاري فقط)</option>
              <option value={1}>ليلة واحدة</option>
              <option value={2}>ليلتان</option>
              <option value={3}>ثلاث ليالٍ</option>
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="panel">قدرة اللوح (واط)</label>
            <select
              id="panel"
              className="select-input"
              value={panelWatt}
              onChange={(event) => setPanelWatt(Number(event.target.value))}
            >
              {PANEL_WATT_OPTIONS.map((watt) => (
                <option key={watt} value={watt}>{watt} واط</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="battery">نوع البطارية</label>
            <select
              id="battery"
              className="select-input"
              value={batteryType}
              onChange={(event) => setBatteryType(event.target.value as BatteryType)}
            >
              {BATTERY_TYPES.map((type) => (
                <option key={type} value={type}>{BATTERY_NAMES_AR[type]}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="card mt-4">
        <h2 className="text-sm font-bold">2) أجهزتك اليومية</h2>
        <p className="mt-1 text-[11px] text-slate-400">
          اجعل العدد 0 لاستبعاد الجهاز. الساعات الافتراضية نموذجية — عدّلها لتناسب استخدامك.
        </p>
        <div className="mt-3 space-y-4">
          {categories.map((category) => (
            <div key={category}>
              <p className="text-[11px] font-bold text-sun-300">{APPLIANCE_CATEGORY_NAMES_AR[category]}</p>
              <div className="mt-1 space-y-1">
                {APPLIANCES.filter((appliance) => appliance.category === category).map((appliance) => {
                  const row = usage[appliance.id] ?? { count: 0, hoursPerDay: appliance.typicalHoursPerDay };
                  return (
                    <div key={appliance.id} className="flex items-center gap-2 rounded-lg border border-white/5 bg-night-900/50 p-2">
                      <span className="flex-1 text-xs">
                        {appliance.nameAr}
                        <span className="text-slate-500"> · {appliance.watts} واط</span>
                      </span>
                      <input
                        aria-label={`عدد ${appliance.nameAr}`}
                        type="number"
                        min={0}
                        max={50}
                        value={row.count}
                        onChange={(event) =>
                          setUsage({
                            ...usage,
                            [appliance.id]: { ...row, count: Math.max(0, Math.min(50, Number(event.target.value) || 0)) },
                          })
                        }
                        className="number-input !mt-0 w-16 px-2 py-1 text-center"
                      />
                      <input
                        aria-label={`ساعات ${appliance.nameAr}`}
                        type="number"
                        min={0.25}
                        max={24}
                        step={0.25}
                        value={row.hoursPerDay}
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          setUsage({
                            ...usage,
                            [appliance.id]: {
                              ...row,
                              hoursPerDay: Math.max(0.25, Math.min(24, Number.isFinite(next) ? next : 0.25)),
                            },
                          });
                        }}
                        className="number-input !mt-0 w-20 px-2 py-1 text-center"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mt-5 text-sm font-bold">3) التصميم المقترح</h2>
        {design ? (
          <ResultCard design={design} />
        ) : (
          <div className="card mt-3 text-center text-sm text-slate-400">
            أضف جهازًا واحدًا على الأقل (اجعل العدد أكبر من صفر) لعرض التصميم.
          </div>
        )}
        <p className="mt-3 text-[11px] text-slate-500">
          الحساب يجري على جهازك بالكامل من آخر بيانات المدن المدمجة — لا تحتاج اتصالًا. الأسعار مرجعية موسومة DEMO.
        </p>
      </section>
    </div>
  );
}
