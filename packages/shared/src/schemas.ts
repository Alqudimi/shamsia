import { z } from 'zod';
import {
  APPLIANCES,
  BATTERY_TYPES,
  CITY_CODES,
  CITY_NAMES_AR,
  MAX_INSTALL_COST_YER,
  MAX_SYSTEM_KW,
  MONTH_CODES,
  MONTH_NAMES_AR,
  PANEL_WATT_OPTIONS,
  REPORT_STATUS_CODES,
  SOURCE_CODES,
  findAppliance,
} from './constants';

const isoDateTime = z.string().datetime({ message: 'التاريخ يجب أن يكون بصيغة ISO 8601' });

export const CitySchema = z.enum(CITY_CODES);
export const BatteryTypeSchema = z.enum(BATTERY_TYPES);
export const SourceSchema = z.enum(SOURCE_CODES);
export const ReportStatusSchema = z.enum(REPORT_STATUS_CODES);

/** جهاز واحد في قائمة الاستخدام: معرف من الكتالوج + العدد + ساعات التشغيل اليومية. */
export const ApplianceUsageSchema = z.object({
  applianceId: z
    .string()
    .trim()
    .min(1)
    .refine((id) => findAppliance(id) !== undefined, {
      message: `الجهاز غير موجود في الكتالوج — الأجهزة المتاحة: ${APPLIANCES.map((a) => a.id).join(', ')}`,
    }),
  count: z.number().int().min(1).max(50),
  hoursPerDay: z.number().finite().min(0.25).max(24),
});
export type ApplianceUsage = z.infer<typeof ApplianceUsageSchema>;

/** مدخلات حاسبة التصميم — نفس العقد على الخادم وفي الواجهة دون اتصال. */
export const SizingInputSchema = z.object({
  city: CitySchema,
  appliances: z.array(ApplianceUsageSchema).min(1, { message: 'أضف جهازًا واحدًا على الأقل' }).max(30),
  autonomyDays: z.number().int().min(0).max(3).default(1),
  panelWatt: z.coerce
    .number()
    .default(550)
    .refine((watt) => (PANEL_WATT_OPTIONS as readonly number[]).includes(watt), {
      message: `قدرة اللوح يجب أن تكون أحد الخيارات: ${PANEL_WATT_OPTIONS.join(' / ')} واط`,
    }),
  batteryType: BatteryTypeSchema.default('LITHIUM'),
});
export type SizingInput = z.infer<typeof SizingInputSchema>;

/** مخرجات التصميم كما تظهر للعميل — كل القيم بالوحدات القياسية والريال اليمني. */
export const SystemDesignSchema = z.object({
  city: CitySchema,
  cityAr: z.string(),
  dailyEnergyKwh: z.number(),
  peakLoadKw: z.number(),
  designMonth: z.enum(MONTH_CODES),
  designMonthAr: z.string(),
  designPeakSunHours: z.number(),
  panelWatt: z.number(),
  panelCount: z.number().int().min(1),
  panelArrayKw: z.number(),
  batteryType: BatteryTypeSchema,
  batteryKwh: z.number(),
  autonomyHours: z.number(),
  inverterKw: z.number(),
  cost: z.object({
    panelsYer: z.number().int(),
    batteryYer: z.number().int(),
    inverterYer: z.number().int(),
    installationYer: z.number().int(),
    totalYer: z.number().int(),
  }),
  monthlyGenerationKwh: z.array(z.number()).length(12),
  dieselSavingsYerYear: z.number().int(),
  dataSource: z.literal('DEMO'),
});
export type SystemDesign = z.infer<typeof SystemDesignSchema>;

/** تقرير تركيب فعلي يشاركه المستخدم أو الشركاء. */
export const InstallReportPayloadSchema = z.object({
  city: CitySchema,
  systemKw: z.number().finite().positive().max(MAX_SYSTEM_KW),
  batteryKwh: z.number().finite().min(0).max(MAX_SYSTEM_KW * 2),
  totalCostYer: z
    .number()
    .finite()
    .positive()
    .max(MAX_INSTALL_COST_YER, { message: 'الكلفة تتجاوز الحد المسموح' }),
  installerName: z.string().trim().min(2).max(80).optional(),
  notes: z.string().trim().max(400).optional(),
});
export type InstallReportPayload = z.infer<typeof InstallReportPayloadSchema>;

export const SubmitterSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  contact: z.string().trim().min(3).max(120).optional(),
});
export type Submitter = z.infer<typeof SubmitterSchema>;

export const CreateInstallReportSchema = z.object({
  payload: InstallReportPayloadSchema,
  submitter: SubmitterSchema.optional(),
});
export type CreateInstallReportDto = z.infer<typeof CreateInstallReportSchema>;

/** بطاقة تقرير كما تظهر للعامة — كلفة الكيلوواط المحسوبة تُضاف تلقائيًا. */
export const InstallReportDtoSchema = z.object({
  id: z.string(),
  city: CitySchema,
  cityAr: z.string(),
  systemKw: z.number(),
  batteryKwh: z.number(),
  totalCostYer: z.number(),
  costPerKwYer: z.number().int(),
  installerName: z.string().optional(),
  notes: z.string().optional(),
  source: SourceSchema,
  recordedAt: isoDateTime,
});
export type InstallReportDto = z.infer<typeof InstallReportDtoSchema>;

export const ListReportsQuerySchema = z.object({
  city: CitySchema.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type ListReportsQuery = z.infer<typeof ListReportsQuerySchema>;

export const ListReportsResponseSchema = z.object({
  reports: z.array(InstallReportDtoSchema),
  generatedAt: z.string(),
});
export type ListReportsResponse = z.infer<typeof ListReportsResponseSchema>;

export const ReviewDecisionSchema = z.enum(['APPROVED', 'REJECTED']);
export type ReviewDecision = z.infer<typeof ReviewDecisionSchema>;

export const ReviewReportBodySchema = z.object({
  note: z.string().trim().max(300).optional(),
});
export const IssueApiKeyBodySchema = z.object({
  label: z.string().trim().min(2).max(60),
});

/** ملخص مدينة في قائمة المدن. */
export const CitySummarySchema = z.object({
  city: CitySchema,
  nameAr: z.string(),
  annualAvgPeakSunHours: z.number(),
  gridHoursPerDay: z.number(),
  dieselYerPerKwh: z.number(),
  dataSource: z.literal('DEMO'),
});
export type CitySummary = z.infer<typeof CitySummarySchema>;

export const CitiesListResponseSchema = z.object({
  cities: z.array(CitySummarySchema),
  generatedAt: z.string(),
});
export type CitiesListResponse = z.infer<typeof CitiesListResponseSchema>;

/** ملف مدينة كامل — 12 شهرًا من ساعات الذروة الشمسية. */
export const CityProfileSchema = z.object({
  city: CitySchema,
  nameAr: z.string(),
  monthlyPeakSunHours: z.array(z.number()).length(12),
  annualAvgPeakSunHours: z.number(),
  gridHoursPerDay: z.number(),
  dieselYerPerKwh: z.number(),
  dataSource: z.literal('DEMO'),
});
export type CityProfile = z.infer<typeof CityProfileSchema>;

export const MetaResponseSchema = z.object({
  service: z.literal('shamsia'),
  version: z.string(),
  cities: z.number().int(),
  appliances: z.number().int(),
  batteryTypes: z.array(BatteryTypeSchema),
  dataSourceNote: z.string(),
});
export type MetaResponse = z.infer<typeof MetaResponseSchema>;

/** اسم المدينة بالعربية — أداة مساعدة مشتركة بين الطرفين. */
export function cityAr(city: keyof typeof CITY_NAMES_AR): string {
  return CITY_NAMES_AR[city];
}

/** اسم الشهر بالعربية. */
export function monthLabelAr(month: (typeof MONTH_CODES)[number]): string {
  return MONTH_NAMES_AR[month];
}
