import type { CreateInstallReportDto } from '@shamsia/shared';
import { InstallReport } from '../../domain/entities/install-report';
import type { InstallReportRepository } from '../../domain/repositories/install-report-repository';
import type { Clock, IdGenerator } from '../ports';

export interface SubmitReportResult {
  readonly id: string;
}

/**
 * استقبال تقرير تركيب مجتمعي جديد — يُخزن بحالة «قيد المراجعة»
 * ولا يظهر للعامة إلا بعد موافقة الإدارة (فصل الاستقبال عن النشر).
 */
export class SubmitInstallReportUseCase {
  constructor(
    private readonly deps: { reports: InstallReportRepository; clock: Clock; ids: IdGenerator },
  ) {}

  async execute(dto: CreateInstallReportDto): Promise<SubmitReportResult> {
    const report = InstallReport.create({
      id: this.deps.ids.next(),
      payload: dto.payload,
      source: 'COMMUNITY',
      submitter: dto.submitter,
      submittedAt: this.deps.clock.now(),
    });
    await this.deps.reports.save(report);
    return { id: report.id };
  }
}
