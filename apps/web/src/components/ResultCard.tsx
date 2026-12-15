import {
  BATTERY_NAMES_AR,
  MONTH_CODES,
  MONTH_NAMES_AR,
  formatKw,
  formatKwh,
  formatYer,
  type SystemDesign,
} from '@shamsia/shared';

/** بطاقة نتيجة التصميم — كل رقم من محرك الحزمة المشتركة نفسه. */
export function ResultCard({ design }: { design: SystemDesign }): JSX.Element {
  return (
    <div className="card mt-4 border-sun-500/30">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-sun-300">
          التصميم المقترح — {design.cityAr}
        </h2>
        <span className="chip border-amber-400/40 bg-amber-400/10 text-amber-300">
          شهر التصميم: {design.designMonthAr}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
        <Stat label="استهلاكك اليومي" value={formatKwh(design.dailyEnergyKwh)} />
        <Stat label="حمل الذروة" value={formatKw(design.peakLoadKw)} />
        <Stat label="قدرة الألواح" value={`${formatKw(design.panelArrayKw)} (${design.panelCount} × ${design.panelWatt} واط)`} />
        <Stat
          label={`بطارية ${BATTERY_NAMES_AR[design.batteryType]}`}
          value={design.batteryKwh === 0 ? 'بلا بطارية' : formatKwh(design.batteryKwh)}
        />
        <Stat
          label="استقلالية ليلية"
          value={design.autonomyHours === 0 ? '—' : `${design.autonomyHours} ساعة`}
        />
        <Stat label="العاكس" value={formatKw(design.inverterKw)} />
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-night-900/70 p-3">
        <h3 className="text-xs font-bold text-slate-300">التكلفة التقديرية (DEMO)</h3>
        <ul className="mt-2 space-y-1 text-xs text-slate-400">
          <li className="flex justify-between"><span>الألواح</span><span>{formatYer(design.cost.panelsYer)}</span></li>
          <li className="flex justify-between"><span>البطارية</span><span>{formatYer(design.cost.batteryYer)}</span></li>
          <li className="flex justify-between"><span>العاكس</span><span>{formatYer(design.cost.inverterYer)}</span></li>
          <li className="flex justify-between"><span>التركيب (15%)</span><span>{formatYer(design.cost.installationYer)}</span></li>
          <li className="flex justify-between border-t border-white/10 pt-1 text-sm font-bold text-sun-300">
            <span>الإجمالي</span><span>{formatYer(design.cost.totalYer)}</span></li>
          <li className="flex justify-between text-emerald-300">
            <span>وفر تقديري عن الديزل سنويًا</span><span>{formatYer(design.dieselSavingsYerYear)}</span></li>
        </ul>
      </div>

      <div className="mt-4">
        <h3 className="text-xs font-bold text-slate-300">التوليد الشهري المتوقع (ك.و.س)</h3>
        <div className="mt-2 flex h-20 items-end gap-1">
          {design.monthlyGenerationKwh.map((kwh, index) => {
            const maxGen = Math.max(...design.monthlyGenerationKwh);
            const height = Math.round((kwh / (maxGen || 1)) * 100);
            return (
              <div key={MONTH_CODES[index]} className="flex flex-1 flex-col items-center gap-0.5">
                <div className="w-full rounded-t bg-emerald-400/60" style={{ height: `${Math.max(8, height)}%` }} title={`${kwh.toFixed(1)}`} />
                <span className="text-[8px] text-slate-500">{MONTH_NAMES_AR[MONTH_CODES[index]].slice(0, 3)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div className="rounded-lg border border-white/10 bg-night-900/60 p-2">
      <p className="text-[10px] text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-bold text-slate-100">{value}</p>
    </div>
  );
}
