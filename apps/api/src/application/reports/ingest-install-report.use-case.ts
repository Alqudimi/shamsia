import type { CreateInstallReportDto } from '@shamsia/shared';
import { InstallReport } from '../../domain/entities/install-report';
import type { InstallReportRepository } from '../../domain/repositories/install-report-repository';
import type { Clock, IdGenerator } from '../ports';

export interface IngestReportResult {
  readonly id: string;
  readonly status: 'APPROVED';
}

/**
 * استلام مباشر من شريك موثوق (مفتاح API): التقرير يُنشر فورًا
 * بحالة APPROVED ومصدر PARTNER — الثقة تُدار بمفتاح العميل لا بمراجعة بشرية.
 */
export class IngestInstallReportUseCase {
  constructor(
    private readonly deps: { reports: InstallReportRepository; clock: Clock; ids: IdGenerator },
  ) {}

  async execute(input: { clientId: string; dto: CreateInstallReportDto }): Promise<IngestReportResult> {
    const report = InstallReport.create({
      id: this.deps.ids.next(),
      payload: dtoPayload(input.dto),
      source: 'PARTNER',
      submitter: submitterOf(input.clientId, input.dto),
      submittedAt: this.deps.clock.now(),
      status: 'APPROVED',
    });
    await this.deps.reports.save(report);
    return { id: report.id, status: 'APPROVED' };
  }
}

function dtoPayload(dto: CreateInstallReportDto): InstallReport['payload'] {
  return dto.payload;
}

function submitterOf(clientId: string, dto: CreateInstallReportDto): { name?: string } | undefined {
  if (dto.submitter?.name) {
    return { name: dto.submitter.name };
  }
  return { name: `شريك API: ${clientId}` };
}
