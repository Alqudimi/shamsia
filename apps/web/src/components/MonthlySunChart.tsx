import { MONTH_CODES, MONTH_NAMES_AR } from '@shamsia/shared';

interface Props {
  monthlyPeakSunHours: readonly number[];
  highlightMonth?: number;
}

/** مخطط أعمدة SVG خالص لساعات الذروة الشهرية — بلا أي مكتبة رسوم. */
export function MonthlySunChart({ monthlyPeakSunHours, highlightMonth }: Props): JSX.Element {
  const max = Math.max(...monthlyPeakSunHours);
  const min = Math.min(...monthlyPeakSunHours);
  return (
    <div>
      <div className="flex h-32 items-end gap-1">
        {MONTH_CODES.map((code, index) => {
          const psh = monthlyPeakSunHours[index];
          const height = Math.round(((psh - 3) / (max - 3 || 1)) * 100);
          const isDesignMonth = highlightMonth !== undefined ? index === highlightMonth : psh === min;
          return (
            <div key={code} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={`w-full rounded-t ${isDesignMonth ? 'bg-sun-500' : 'bg-sun-400/60'}`}
                style={{ height: `${Math.max(10, height)}%` }}
                title={`${psh.toFixed(1)} ك.و.س/م²/يوم`}
              />
              <span className="text-[9px] text-slate-500">{MONTH_NAMES_AR[code].slice(0, 3)}</span>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[11px] text-slate-500">
        ساعات الذروة الشمسية (kWh/m²/يوم) — العمود الأغمق هو شهر التصميم ({min.toFixed(1)}).
      </p>
    </div>
  );
}
