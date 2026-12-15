import type { InstallReportPayload } from '@shamsia/shared';

/**
 * بيانات تجريبية حتمية موسومة DEMO — تقارير تركيب واقعية الشكل لكنها غير حقيقية،
 * تُزرع عند أول إقلاع (SEED_DEMO=true) حتى لا تُفتح المنصة فارغة.
 * التواريخ والأرقام ثابتة وقابلة لإعادة الإنتاج في الاختبارات.
 */
export interface DemoInstallReport {
  readonly id: string;
  readonly payload: InstallReportPayload;
  readonly submittedAtIso: string;
}

export const DEMO_INSTALL_REPORTS: readonly DemoInstallReport[] = [
  {
    id: 'demo-report-1',
    payload: {
      city: 'SANAA',
      systemKw: 6.6,
      batteryKwh: 10,
      totalCostYer: 3_850_000,
      installerName: 'شركة النور للطاقة الشمسية',
      notes: 'نظام منزلي: ثلاجة، مضخة مياه، إنارة، تلفاز — استقلالية ليل كامل.',
    },
    submittedAtIso: '2026-10-05T09:30:00.000Z',
  },
  {
    id: 'demo-report-2',
    payload: {
      city: 'ADEN',
      systemKw: 4.4,
      batteryKwh: 8,
      totalCostYer: 2_600_000,
      installerName: 'مؤسسة الشمس اليمنية',
      notes: 'شقة سكنية بثلاث غرف مع مكيف صغير مسائي.',
    },
    submittedAtIso: '2026-10-18T11:15:00.000Z',
  },
  {
    id: 'demo-report-3',
    payload: {
      city: 'TAIZ',
      systemKw: 3.3,
      batteryKwh: 5,
      totalCostYer: 1_950_000,
      notes: 'منزل متوسط — أُضيف لاحقًا لوح رابع للشتاء.',
    },
    submittedAtIso: '2026-11-02T08:00:00.000Z',
  },
  {
    id: 'demo-report-4',
    payload: {
      city: 'HODEIDAH',
      systemKw: 8.8,
      batteryKwh: 15,
      totalCostYer: 5_200_000,
      installerName: 'مجموعة الساحل للطاقة',
      notes: 'محل عصائر ومبردات تجارية — تشغيل نهاري أساسًا.',
    },
    submittedAtIso: '2026-11-09T13:45:00.000Z',
  },
  {
    id: 'demo-report-5',
    payload: {
      city: 'IBB',
      systemKw: 2.2,
      batteryKwh: 4,
      totalCostYer: 1_400_000,
      notes: 'استوديو صغير: لابتوب وإنارة وراوتر وثلاجة.',
    },
    submittedAtIso: '2026-11-15T10:20:00.000Z',
  },
  {
    id: 'demo-report-6',
    payload: {
      city: 'MUKALLA',
      systemKw: 7.7,
      batteryKwh: 12,
      totalCostYer: 4_600_000,
      installerName: 'شركة حضرموت للأنظمة الكهروضوئية',
      notes: 'منزل عائلي كبير مع غسالة ومضخة.',
    },
    submittedAtIso: '2026-11-22T09:00:00.000Z',
  },
  {
    id: 'demo-report-7',
    payload: {
      city: 'SEIYUN',
      systemKw: 5.5,
      batteryKwh: 9,
      totalCostYer: 3_200_000,
      notes: 'مزرعة صغيرة: مضخة ري وإنارة حقلية.',
    },
    submittedAtIso: '2026-12-01T07:30:00.000Z',
  },
  {
    id: 'demo-report-8',
    payload: {
      city: 'MARIB',
      systemKw: 11,
      batteryKwh: 20,
      totalCostYer: 7_100_000,
      installerName: 'مؤسسة الطاقة المتكاملة',
      notes: 'فيلا بملحق خارجي — مكيفان نهاريًا وثلاجة تجارية.',
    },
    submittedAtIso: '2026-12-08T14:10:00.000Z',
  },
];
