import type { ReviewDecision } from '@shamsia/shared';
import { RecordNotFoundError } from '../../domain/errors';
import type { InstallReport } from '../../domain/entities/install-report';
import type { InstallReportRepository } from '../../domain/repositories/install-report-repository';
import type { Clock } from '../ports';

export interface ReviewReportResult {
  readonly id: string;
  readonly status: 'APPROVED' | 'REJECTED';
}

/**
 * مراجعة إدارية لتقرير مجتمعي — الاعتماد ينشره للعامة،
 * والرفض يحفظ السبب في سجل المراجعة دون حذف الأثر.
 */
export class ReviewInstallReportUseCase {
  constructor(private readonly deps: { reports: InstallReportRepository; clock: Clock }) {}

  async execute(input: {
    id: string;
    decision: ReviewDecision;
    note?: string;
  }): Promise<ReviewReportResult> {
    const existing = await this.deps.reports.findById(input.id);
    if (!existing) {
      throw new RecordNotFoundError('التقرير');
    }
    const now = this.deps.clock.now();
    const reviewed: InstallReport =
      input.decision === 'APPROVED'
        ? existing.approve(now, input.note)
        : existing.reject(now, input.note);
    await this.deps.reports.save(reviewed);
    return { id: reviewed.id, status: reviewed.status as 'APPROVED' | 'REJECTED' };
  }
}
