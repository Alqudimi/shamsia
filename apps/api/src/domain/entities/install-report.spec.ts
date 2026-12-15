import { describe, expect, it } from 'vitest';
import { InstallReport } from './install-report';
import { ValidationError } from '../errors';

const BASE_PROPS = {
  id: 'rep-1',
  payload: {
    city: 'SANAA' as const,
    systemKw: 5.5,
    batteryKwh: 9,
    totalCostYer: 3_200_000,
    installerName: 'شركة النور',
  },
  source: 'COMMUNITY' as const,
  submittedAt: new Date('2026-12-01T09:00:00.000Z'),
};

describe('كيان تقرير التركيب — آلة الحالات', () => {
  it('يُنشأ قيد المراجعة افتراضيًا', () => {
    const report = InstallReport.create(BASE_PROPS);
    expect(report.status).toBe('PENDING');
    expect(report.city).toBe('SANAA');
    expect(reviewedAt(report)).toBeUndefined();
  });

  it('الاعتماد يثبت التاريخ والملاحظة', () => {
    const now = new Date('2026-12-02T10:00:00.000Z');
    const approved = InstallReport.create(BASE_PROPS).approve(now, 'فاتورة موثقة');
    expect(approved.status).toBe('APPROVED');
    expect(reviewedAt(approved)?.toISOString()).toBe(now.toISOString());
    expect(approved.reviewNote).toBe('فاتورة موثقة');
  });

  it('الرفض يحفظ السبب دون حذف الأصل', () => {
    const now = new Date('2026-12-02T10:00:00.000Z');
    const rejected = InstallReport.create(BASE_PROPS).reject(now, 'أرقام غير متسقة');
    expect(rejected.status).toBe('REJECTED');
    expect(rejected.reviewNote).toBe('أرقام غير متسقة');
  });

  it('يرفض أي انتقال ثانٍ بعد المراجعة', () => {
    const now = new Date('2026-12-02T10:00:00.000Z');
    const approved = InstallReport.create(BASE_PROPS).approve(now);
    expect(() => approved.reject(now)).toThrow();
    expect(() => approved.approve(now)).toThrow();
  });

  it('يرفض قيمًا منفلتة في القدرة أو الكلفة', () => {
    expect(() =>
      InstallReport.create({ ...BASE_PROPS, payload: { ...BASE_PROPS.payload, systemKw: 0 } }),
    ).toThrow(ValidationError);
    expect(() =>
      InstallReport.create({ ...BASE_PROPS, payload: { ...BASE_PROPS.payload, totalCostYer: -5 } }),
    ).toThrow(ValidationError);
    expect(() =>
      InstallReport.create({ ...BASE_PROPS, payload: { ...BASE_PROPS.payload, batteryKwh: -1 } }),
    ).toThrow(ValidationError);
  });
});

function reviewedAt(report: InstallReport): Date | undefined {
  return report.reviewedAt;
}
