import type { City, InstallReportPayload, ReportStatus, SourceCode, Submitter } from '@shamsia/shared';
import { InvalidTransitionError, ValidationError } from '../errors';

/** خصائص تقرير التركيب كما تُخزن وتُنقل. */
export interface InstallReportProps {
  readonly id: string;
  readonly payload: InstallReportPayload;
  readonly status: ReportStatus;
  readonly source: SourceCode;
  readonly submitter?: Submitter;
  readonly submittedAt: Date;
  readonly reviewedAt?: Date;
  readonly reviewNote?: string;
}

/**
 * كيان تقرير تركيب — آلة حالات صارمة:
 * PENDING → APPROVED | REJECTED، وأي انتقال آخر مرفوض.
 */
export class InstallReport {
  private constructor(private readonly props: InstallReportProps) {}

  static create(
    props: Omit<InstallReportProps, 'status' | 'reviewedAt' | 'reviewNote'> & {
      status?: ReportStatus;
    },
  ): InstallReport {
    const { payload } = props;
    if (!Number.isFinite(payload.systemKw) || payload.systemKw <= 0 || payload.systemKw > 100) {
      throw new ValidationError('قدرة النظام يجب أن تكون بين 0.1 و 100 كيلوواط');
    }
    if (!Number.isFinite(payload.totalCostYer) || payload.totalCostYer <= 0) {
      throw new ValidationError('الكلفة الإجمالية يجب أن تكون رقمًا موجبًا');
    }
    if (payload.batteryKwh < 0) {
      throw new ValidationError('سعة البطارية لا يمكن أن تكون سالبة');
    }
    return new InstallReport({ ...props, status: props.status ?? 'PENDING' });
  }

  get id(): string {
    return this.props.id;
  }

  get payload(): InstallReportPayload {
    return this.props.payload;
  }

  get status(): ReportStatus {
    return this.props.status;
  }

  get source(): SourceCode {
    return this.props.source;
  }

  get submitter(): Submitter | undefined {
    return this.props.submitter;
  }

  get submittedAt(): Date {
    return this.props.submittedAt;
  }

  get reviewedAt(): Date | undefined {
    return this.props.reviewedAt;
  }

  get reviewNote(): string | undefined {
    return this.props.reviewNote;
  }

  get city(): City {
    return this.props.payload.city;
  }

  approve(now: Date, note?: string): InstallReport {
    if (this.props.status !== 'PENDING') {
      throw new InvalidTransitionError('لا يمكن اعتماد تقرير تمت مراجعته مسبقًا');
    }
    return new InstallReport({ ...this.props, status: 'APPROVED', reviewedAt: now, reviewNote: note });
  }

  reject(now: Date, note?: string): InstallReport {
    if (this.props.status !== 'PENDING') {
      throw new InvalidTransitionError('لا يمكن رفض تقرير تمت مراجعته مسبقًا');
    }
    return new InstallReport({ ...this.props, status: 'REJECTED', reviewedAt: now, reviewNote: note });
  }
}
