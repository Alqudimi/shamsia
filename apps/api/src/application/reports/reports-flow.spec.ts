import { describe, expect, it } from 'vitest';
import { SubmitInstallReportUseCase } from './submit-install-report.use-case';
import { ReviewInstallReportUseCase } from './review-install-report.use-case';
import { ListInstallReportsUseCase } from './list-install-reports.use-case';
import { IngestInstallReportUseCase } from './ingest-install-report.use-case';
import { InMemoryInstallReportRepository } from '../../infrastructure/persistence/memory/memory-install-report.repository';
import { fixedClock, sequenceIdGenerator } from '../../testing/stubs';
import { InvalidTransitionError, RecordNotFoundError } from '../../domain/errors';

const reports = new InMemoryInstallReportRepository();
const clock = fixedClock('2026-12-15T10:00:00.000Z');
const { generator } = sequenceIdGenerator('rpt');

const SAMPLE_DTO = {
  payload: {
    city: 'IBB' as const,
    systemKw: 3.3,
    batteryKwh: 5,
    totalCostYer: 2_100_000,
    installerName: 'ورشة الأمل للطاقة',
  },
  submitter: { name: 'أبو محمد' },
};

describe('دورة حياة تقرير التركيب', () => {
  it('الاستقبال يخزن قيد المراجعة ولا يظهر في القائمة العامة', async () => {
    const submitted = await new SubmitInstallReportUseCase({ reports, clock, ids: generator }).execute(SAMPLE_DTO);
    expect(submitted.id).toBe('rpt-1');

    const publicList = await new ListInstallReportsUseCase({ reports, clock }).execute({ status: 'APPROVED' });
    expect(publicList.response.reports).toHaveLength(0);

    const adminList = await new ListInstallReportsUseCase({ reports, clock }).execute();
    expect(adminList.response.reports).toHaveLength(1);
    expect(adminList.response.reports[0].source).toBe('COMMUNITY');
  });

  it('الاعتماد ينشر التقرير لكلفة لكل كيلوواط محسوبة', async () => {
    await new ReviewInstallReportUseCase({ reports, clock }).execute({
      id: 'rpt-1',
      decision: 'APPROVED',
      note: 'تم التحقق من الفاتورة',
    });
    const publicList = await new ListInstallReportsUseCase({ reports, clock }).execute({ status: 'APPROVED' });
    expect(publicList.response.reports).toHaveLength(1);
    const card = publicList.response.reports[0];
    expect(card.costPerKwYer).toBe(Math.round(2_100_000 / 3.3));
    expect(card.cityAr).toBe('إب');
  });

  it('رفض تقرير معتمد مرفوض بالانتقال المزدوج', async () => {
    await expect(
      new ReviewInstallReportUseCase({ reports, clock }).execute({ id: 'rpt-1', decision: 'REJECTED' }),
    ).rejects.toThrow(InvalidTransitionError);
  });

  it('مراجعة تقرير غير موجود ترفع 404', async () => {
    await expect(
      new ReviewInstallReportUseCase({ reports, clock }).execute({ id: 'nope', decision: 'APPROVED' }),
    ).rejects.toThrow(RecordNotFoundError);
  });

  it('الاستلام المباشر من شريك ينشر فورًا بمصدر PARTNER', async () => {
    const { generator: ids2 } = sequenceIdGenerator('prt');
    const result = await new IngestInstallReportUseCase({ reports, clock, ids: ids2 }).execute({
      clientId: 'partner-1',
      dto: {
        payload: { city: 'MUKALLA', systemKw: 9.9, batteryKwh: 14, totalCostYer: 5_800_000 },
      },
    });
    expect(result.status).toBe('APPROVED');
    const list = await new ListInstallReportsUseCase({ reports, clock }).execute({ status: 'APPROVED', city: 'MUKALLA' });
    expect(list.response.reports).toHaveLength(1);
    expect(list.response.reports[0].source).toBe('PARTNER');
    expect(list.response.reports[0].installerName).toBe('شريك API: partner-1');
  });

  it('التصفية بالمدينة تعزل نتائجها', async () => {
    const list = await new ListInstallReportsUseCase({ reports, clock }).execute({ status: 'APPROVED', city: 'IBB' });
    expect(list.response.reports).toHaveLength(1);
    expect(list.response.reports[0].city).toBe('IBB');
  });
});
