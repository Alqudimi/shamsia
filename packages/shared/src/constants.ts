/**
 * ثوابت منصة «شمسية» — المصدر الوحيد للحقيقة بين الواجهة الخلفية والواجهة الأمامية.
 * أي إضافة هنا تظهر تلقائيًا في الـ API والتطبيق عبر نقطة /v1/meta.
 *
 * سياسة البيانات: كل الأرقام المرجعية (ساعات الشمس، تكاليف المكونات، كلفة الديزل)
 * موسومة بمصدر DEMO — حتمية وقابلة للتحقق وواضحة أنها تقديرية، وتُستبدل تدريجيًا
 * ببيانات معتمدة من شركاء موثوقين دون تغيير أي عقد برمجي.
 */

export const API_PREFIX = 'v1' as const;
export const API_VERSION = '0.1.0' as const;

/** مصدر البيانات المسموح في الاستجابات العامة. */
export const SOURCE_CODES = ['COMMUNITY', 'PARTNER', 'DEMO'] as const;
export type SourceCode = (typeof SOURCE_CODES)[number];
export const SOURCE_NAMES_AR: Readonly<Record<SourceCode, string>> = {
  COMMUNITY: 'مجتمعي',
  PARTNER: 'شريك موثوق',
  DEMO: 'بيانات تجريبية',
};

/** حالات تقرير التركيب. */
export const REPORT_STATUS_CODES = ['PENDING', 'APPROVED', 'REJECTED'] as const;
export type ReportStatus = (typeof REPORT_STATUS_CODES)[number];

/** مدن التغطية — إشعاع شمسي ساعات الذروة (kWh/m²/يوم) لكل شهر. */
export const CITY_CODES = [
  'SANAA',
  'ADEN',
  'TAIZ',
  'HODEIDAH',
  'IBB',
  'MUKALLA',
  'SEIYUN',
  'MARIB',
  'DHAMAR',
  'SAADAH',
  'LAHJ',
] as const;
export type City = (typeof CITY_CODES)[number];

export const CITY_NAMES_AR: Readonly<Record<City, string>> = {
  SANAA: 'صنعاء',
  ADEN: 'عدن',
  TAIZ: 'تعز',
  HODEIDAH: 'الحديدة',
  IBB: 'إب',
  MUKALLA: 'المكلا',
  SEIYUN: 'سيئون',
  MARIB: 'مأرب',
  DHAMAR: 'ذمار',
  SAADAH: 'صعدة',
  LAHJ: 'لحج',
};

/** بيانات تجريبية موسومة DEMO: إشعاع شهري + ساعات كهرباء الشبكة + كلفة كيلوواط الديزل. */
export const CITY_PROFILES: Readonly<
  Record<City, { monthlyPeakSunHours: readonly number[]; gridHoursPerDay: number; dieselYerPerKwh: number }>
> = {
  SANAA: {
    monthlyPeakSunHours: [6.2, 6.6, 7.0, 7.2, 7.3, 7.4, 7.2, 7.1, 7.0, 6.6, 6.1, 5.9],
    gridHoursPerDay: 8,
    dieselYerPerKwh: 320,
  },
  ADEN: {
    monthlyPeakSunHours: [5.8, 6.2, 6.6, 6.9, 7.0, 7.1, 6.8, 6.7, 6.6, 6.3, 5.9, 5.6],
    gridHoursPerDay: 12,
    dieselYerPerKwh: 300,
  },
  TAIZ: {
    monthlyPeakSunHours: [5.9, 6.3, 6.7, 7.0, 7.1, 7.2, 6.9, 6.8, 6.7, 6.4, 6.0, 5.7],
    gridHoursPerDay: 6,
    dieselYerPerKwh: 340,
  },
  HODEIDAH: {
    monthlyPeakSunHours: [5.7, 6.1, 6.5, 6.8, 7.0, 7.1, 6.7, 6.6, 6.5, 6.2, 5.8, 5.5],
    gridHoursPerDay: 10,
    dieselYerPerKwh: 310,
  },
  IBB: {
    monthlyPeakSunHours: [5.8, 6.2, 6.6, 6.9, 7.1, 7.2, 6.9, 6.8, 6.6, 6.2, 5.8, 5.5],
    gridHoursPerDay: 7,
    dieselYerPerKwh: 330,
  },
  MUKALLA: {
    monthlyPeakSunHours: [6.0, 6.4, 6.8, 7.1, 7.2, 7.3, 7.0, 6.9, 6.8, 6.5, 6.1, 5.8],
    gridHoursPerDay: 11,
    dieselYerPerKwh: 290,
  },
  SEIYUN: {
    monthlyPeakSunHours: [6.3, 6.7, 7.1, 7.4, 7.5, 7.6, 7.3, 7.2, 7.1, 6.8, 6.3, 6.0],
    gridHoursPerDay: 9,
    dieselYerPerKwh: 280,
  },
  MARIB: {
    monthlyPeakSunHours: [6.1, 6.5, 6.9, 7.2, 7.4, 7.5, 7.2, 7.1, 7.0, 6.7, 6.2, 5.9],
    gridHoursPerDay: 9,
    dieselYerPerKwh: 300,
  },
  DHAMAR: {
    monthlyPeakSunHours: [6.0, 6.4, 6.8, 7.1, 7.2, 7.3, 7.1, 7.0, 6.8, 6.4, 5.9, 5.6],
    gridHoursPerDay: 7,
    dieselYerPerKwh: 330,
  },
  SAADAH: {
    monthlyPeakSunHours: [6.0, 6.4, 6.8, 7.1, 7.2, 7.3, 7.1, 7.0, 6.9, 6.5, 6.0, 5.7],
    gridHoursPerDay: 6,
    dieselYerPerKwh: 340,
  },
  LAHJ: {
    monthlyPeakSunHours: [5.8, 6.2, 6.6, 6.9, 7.0, 7.1, 6.8, 6.7, 6.6, 6.3, 5.9, 5.6],
    gridHoursPerDay: 9,
    dieselYerPerKwh: 310,
  },
};

export const MONTH_CODES = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
] as const;
export type MonthCode = (typeof MONTH_CODES)[number];
export const MONTH_NAMES_AR: Readonly<Record<MonthCode, string>> = {
  JAN: 'يناير',
  FEB: 'فبراير',
  MAR: 'مارس',
  APR: 'أبريل',
  MAY: 'مايو',
  JUN: 'يونيو',
  JUL: 'يوليو',
  AUG: 'أغسطس',
  SEP: 'سبتمبر',
  OCT: 'أكتوبر',
  NOV: 'نوفمبر',
  DEC: 'ديسمبر',
};

/** كتالوج الأجهزة المنزلية — واط مقنن وساعات تشغيل نموذجية يوميًا. */
export const APPLIANCE_CATEGORIES = [
  'LIGHTING',
  'COOLING',
  'ENTERTAINMENT',
  'KITCHEN',
  'WATER',
  'WORK',
  'OTHER',
] as const;
export type ApplianceCategory = (typeof APPLIANCE_CATEGORIES)[number];
export const APPLIANCE_CATEGORY_NAMES_AR: Readonly<Record<ApplianceCategory, string>> = {
  LIGHTING: 'إنارة',
  COOLING: 'تبريد وتكييف',
  ENTERTAINMENT: 'ترفيه',
  KITCHEN: 'مطبخ',
  WATER: 'مياه',
  WORK: 'عمل ودراسة',
  OTHER: 'أخرى',
};

export interface Appliance {
  readonly id: string;
  readonly nameAr: string;
  readonly watts: number;
  readonly typicalHoursPerDay: number;
  readonly category: ApplianceCategory;
}

export const APPLIANCES: readonly Appliance[] = [
  { id: 'bulb-led', nameAr: 'لمبة LED', watts: 10, typicalHoursPerDay: 5, category: 'LIGHTING' },
  { id: 'fan-ceiling', nameAr: 'مروحة سقف', watts: 75, typicalHoursPerDay: 6, category: 'COOLING' },
  { id: 'ac-split', nameAr: 'مكيف سبليت', watts: 1200, typicalHoursPerDay: 5, category: 'COOLING' },
  { id: 'fridge', nameAr: 'ثلاجة', watts: 150, typicalHoursPerDay: 8, category: 'KITCHEN' },
  { id: 'freezer', nameAr: 'فريزر', watts: 200, typicalHoursPerDay: 8, category: 'KITCHEN' },
  { id: 'tv-led', nameAr: 'تلفاز', watts: 100, typicalHoursPerDay: 5, category: 'ENTERTAINMENT' },
  { id: 'sat-receiver', nameAr: 'رسيفر', watts: 25, typicalHoursPerDay: 5, category: 'ENTERTAINMENT' },
  { id: 'washing-machine', nameAr: 'غسالة', watts: 500, typicalHoursPerDay: 1, category: 'KITCHEN' },
  { id: 'iron', nameAr: 'مكواة', watts: 1000, typicalHoursPerDay: 0.5, category: 'KITCHEN' },
  { id: 'microwave', nameAr: 'مايكرويف', watts: 900, typicalHoursPerDay: 0.5, category: 'KITCHEN' },
  { id: 'laptop', nameAr: 'لابتوب', watts: 65, typicalHoursPerDay: 6, category: 'WORK' },
  { id: 'phone-charger', nameAr: 'شواحن جوال', watts: 10, typicalHoursPerDay: 3, category: 'OTHER' },
  { id: 'wifi-router', nameAr: 'راوتر إنترنت', watts: 10, typicalHoursPerDay: 24, category: 'OTHER' },
  { id: 'water-pump', nameAr: 'مضخة مياه', watts: 750, typicalHoursPerDay: 1, category: 'WATER' },
];

export function findAppliance(id: string): Appliance | undefined {
  return APPLIANCES.find((item) => item.id === id);
}

/** أنواع البطاريات المدعومة وعمق التفريغ المسموح (DoD). */
export const BATTERY_TYPES = ['LITHIUM', 'AGM'] as const;
export type BatteryType = (typeof BATTERY_TYPES)[number];
export const BATTERY_NAMES_AR: Readonly<Record<BatteryType, string>> = {
  LITHIUM: 'ليثيوم',
  AGM: 'أغم (حمض الرصاص)',
};
export const BATTERY_DOD: Readonly<Record<BatteryType, number>> = {
  LITHIUM: 0.9,
  AGM: 0.5,
};

/** خيارات قدرة اللوح الواحد (واط). */
export const PANEL_WATT_OPTIONS = [300, 450, 550] as const;

/** معاملات التصميم الثابتة. */
export const SYSTEM_LOSS_FACTOR = 0.75 as const;
export const INVERTER_SAFETY_FACTOR = 1.25 as const;
export const DEFAULT_AUTONOMY_DAYS = 1 as const;
export const DAYS_PER_MONTH = 30.4 as const;

/** أسعار مرجعية تجريبية (ريال يمني) — موسومة DEMO في كل الاستجابات. */
export const PANEL_YER_PER_WATT = 900 as const;
export const BATTERY_YER_PER_KWH: Readonly<Record<BatteryType, number>> = {
  LITHIUM: 120_000,
  AGM: 60_000,
};
export const INVERTER_YER_PER_KW = 90_000 as const;
export const INSTALL_RATE = 0.15 as const;

/** حدود وقائية على المدخلات. */
export const MAX_DAILY_ENERGY_KWH = 200 as const;
export const MAX_SYSTEM_KW = 100 as const;
export const MAX_INSTALL_COST_YER = 1_000_000_000 as const;
