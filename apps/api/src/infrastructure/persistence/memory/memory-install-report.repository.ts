import type { ReportStatus } from '@shamsia/shared';
import type { InstallReport } from '../../../domain/entities/install-report';
import type { InstallReportRepository } from '../../../domain/repositories/install-report-repository';

/** مستودع ذاكرتي لتقارير التركيب — للاختبارات ووضع الذاكرة. */
export class InMemoryInstallReportRepository implements InstallReportRepository {
  private readonly reports = new Map<string, InstallReport>();

  async findById(id: string): Promise<InstallReport | null> {
    return this.reports.get(id) ?? null;
  }

  async list(status?: ReportStatus, city?: string): Promise<readonly InstallReport[]> {
    const all = [...this.reports.values()];
    const filtered = all.filter(
      (report) =>
        (!status || report.status === status) && (!city || report.payload.city === city),
    );
    return filtered.sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
  }

  async save(report: InstallReport): Promise<void> {
    this.reports.set(report.id, report);
  }

  async count(): Promise<number> {
    return this.reports.size;
  }
}
