import type { City, ListReportsResponse, ReportStatus } from '@shamsia/shared';
import type { InstallReport } from '../../domain/entities/install-report';
import type { InstallReportRepository } from '../../domain/repositories/install-report-repository';
import type { Clock } from '../ports';
import { toInstallReportDto } from '../mappers';

export interface ListInstallReportsResult {
  readonly response: ListReportsResponse;
}

/** قائمة التقارير — العامة ترى المعتمدة فقط، والإدارة ترى كل الحالات. */
export class ListInstallReportsUseCase {
  constructor(private readonly deps: { reports: InstallReportRepository; clock: Clock }) {}

  async execute(options?: {
    status?: ReportStatus;
    city?: City;
    limit?: number;
  }): Promise<ListInstallReportsResult> {
    const limit = options?.limit ?? 20;
    const reports = await this.deps.reports.list(options?.status, options?.city);
    const visible: InstallReport[] = reports.slice(0, limit);
    return {
      response: {
        reports: visible.map(toInstallReportDto),
        generatedAt: this.deps.clock.now().toISOString(),
      },
    };
  }
}
