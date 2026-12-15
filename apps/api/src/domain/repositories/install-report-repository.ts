import type { ReportStatus } from '@shamsia/shared';
import type { InstallReport } from '../entities/install-report';

/** منفذ مستودع تقارير التركيب. */
export interface InstallReportRepository {
  findById(id: string): Promise<InstallReport | null>;
  list(status?: ReportStatus, city?: string): Promise<readonly InstallReport[]>;
  save(report: InstallReport): Promise<void>;
  count(): Promise<number>;
}
