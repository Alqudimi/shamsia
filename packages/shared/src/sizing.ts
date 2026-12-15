import {
  BATTERY_DOD,
  BATTERY_YER_PER_KWH,
  DAYS_PER_MONTH,
  DEFAULT_AUTONOMY_DAYS,
  INVERTER_SAFETY_FACTOR,
  INVERTER_YER_PER_KW,
  INSTALL_RATE,
  MONTH_CODES,
  CITY_PROFILES,
  CITY_NAMES_AR,
  PANEL_YER_PER_WATT,
  SYSTEM_LOSS_FACTOR,
  findAppliance,
  type City,
  type BatteryType,
} from './constants';
import {
  cityAr,
  monthLabelAr,
  type ApplianceUsage,
  type SystemDesign,
  type SizingInput,
} from './schemas';

/** تقريب لمنزلتين عشريتين — يُستخدم فقط عند العرض، والحسابات الداخلية بدقة كاملة. */
function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** تقريب لمنزلة واحدة. */
function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/** متوسط ساعات الذروة السنوي لمدينة من جدولها الشهري. */
export function annualAvgPeakSunHours(monthly: readonly number[]): number {
  const total = monthly.reduce((sum, value) => sum + value, 0);
  return round2(total / monthly.length);
}

/** شهر التصميم: الشهر الأسوأ في السنة — النظام يُحجَّم عليه حتى يعمل في كل الفصول. */
export function designMonthOf(
  monthly: readonly number[],
): { index: number; code: (typeof MONTH_CODES)[number]; peakSunHours: number } {
  let index = 0;
  for (let i = 1; i < monthly.length; i += 1) {
    if (monthly[i] < monthly[index]) {
      index = i;
    }
  }
  return { index, code: MONTH_CODES[index], peakSunHours: monthly[index] };
}

/**
 * محرك التصميم الشمسي — دالة نقية بلا أثر جانبي، مصدر الحقيقة الوحيد
 * للخادم وللواجهة (تعمل دون اتصال) وللاختبارات في الحزم الثلاثة.
 *
 * المنهجية:
 *  1) الطاقة اليومية = مجموع (واط الجهاز × العدد × ساعات التشغيل) ÷ 1000.
 *  2) قدرة الألواح = الطاقة اليومية ÷ (ساعات ذروة شهر التصميم × معامل الفقد).
 *  3) عدد الألواح = تجزئة أعلى لعدد اللوحات المطلوبة من قدرة اللوح المختار.
 *  4) البطارية = أيام الاستقلالية × الطاقة اليومية ÷ عمق التفريغ المسموح.
 *  5) العاكس = حمل الذروة × معامل الأمان.
 *  6) التكلفة من الأسعار المرجعية (DEMO) + تركيب 15%.
 */
export function calculateSystemDesign(city: City, input: SizingInput): SystemDesign {
  const profile = CITY_PROFILES[city];
  const autonomyDays = input.autonomyDays ?? DEFAULT_AUTONOMY_DAYS;
  const panelWatt = input.panelWatt;
  const batteryType: BatteryType = input.batteryType;

  let dailyEnergyWh = 0;
  let peakLoadW = 0;
  for (const usage of input.appliances as readonly ApplianceUsage[]) {
    const appliance = findAppliance(usage.applianceId);
    if (!appliance) {
      throw new Error(`الجهاز غير معروف: ${usage.applianceId}`);
    }
    dailyEnergyWh += appliance.watts * usage.count * usage.hoursPerDay;
    peakLoadW += appliance.watts * usage.count;
  }
  const dailyEnergyKwh = dailyEnergyWh / 1000;
  const peakLoadKw = peakLoadW / 1000;

  const design = designMonthOf(profile.monthlyPeakSunHours);
  const panelArrayKwRequired = dailyEnergyKwh / (design.peakSunHours * SYSTEM_LOSS_FACTOR);
  const panelCount = Math.max(1, Math.ceil((panelArrayKwRequired * 1000) / panelWatt));
  const panelArrayKw = round2((panelCount * panelWatt) / 1000);

  const batteryKwh =
    autonomyDays === 0 ? 0 : round2((autonomyDays * dailyEnergyKwh) / BATTERY_DOD[batteryType]);
  const autonomyHours =
    peakLoadKw === 0 || batteryKwh === 0
      ? 0
      : round1((batteryKwh * BATTERY_DOD[batteryType]) / peakLoadKw);

  const inverterKw = round2(peakLoadKw * INVERTER_SAFETY_FACTOR);

  const panelsYer = Math.round(panelCount * panelWatt * PANEL_YER_PER_WATT);
  const batteryYer = Math.round(batteryKwh * BATTERY_YER_PER_KWH[batteryType]);
  const inverterYer = Math.round(inverterKw * INVERTER_YER_PER_KW);
  const installationYer = Math.round(INSTALL_RATE * (panelsYer + batteryYer + inverterYer));
  const totalYer = panelsYer + batteryYer + inverterYer + installationYer;

  const monthlyGenerationKwh = profile.monthlyPeakSunHours.map((psh) =>
    round1(panelArrayKw * psh * DAYS_PER_MONTH * SYSTEM_LOSS_FACTOR),
  );

  const dieselSavingsYerYear = Math.round(
    dailyEnergyKwh * 365 * profile.dieselYerPerKwh,
  );

  return {
    city,
    cityAr: CITY_NAMES_AR[city],
    dailyEnergyKwh: round2(dailyEnergyKwh),
    peakLoadKw: round2(peakLoadKw),
    designMonth: design.code,
    designMonthAr: monthLabelAr(design.code),
    designPeakSunHours: design.peakSunHours,
    panelWatt,
    panelCount,
    panelArrayKw,
    batteryType,
    batteryKwh,
    autonomyHours,
    inverterKw,
    cost: {
      panelsYer,
      batteryYer,
      inverterYer,
      installationYer,
      totalYer,
    },
    monthlyGenerationKwh,
    dieselSavingsYerYear,
    dataSource: 'DEMO',
  };
}

/** اسم المدينة بالعربية من المُعرّف — غلاف مختصر للاستخدام في الواجهة. */
export function cityNameAr(city: City): string {
  return cityAr(city);
}
