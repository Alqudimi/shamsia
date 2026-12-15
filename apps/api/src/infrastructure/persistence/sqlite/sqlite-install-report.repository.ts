import type { ReportStatus, Submitter } from '@shamsia/shared';
import { InstallReport, type InstallReportProps } from '../../../domain/entities/install-report';
import type { InstallReportRepository } from '../../../domain/repositories/install-report-repository';
import type { SqliteConnection } from './sqlite-connection';

interface ReportRow {
  id: string;
  payload: string;
  status: string;
  source: string;
  submitter_json: string | null;
  submitted_at: string;
  reviewed_at: string | null;
  review_note: string | null;
}

export class SqliteInstallReportRepository implements InstallReportRepository {
  private readonly insert;
  private readonly selectById;
  private readonly selectAll;
  private readonly selectByStatus;

  constructor(connection: SqliteConnection) {
    this.insert = connection.prepare(
      `INSERT OR REPLACE INTO install_reports
         (id, payload, status, source, submitter_json, submitted_at, reviewed_at, review_note)
       VALUES (@id, @payload, @status, @source, @submitter_json, @submitted_at, @reviewed_at, @review_note)`,
    );
    this.selectById = connection.prepare('SELECT * FROM install_reports WHERE id = ?');
    this.selectAll = connection.prepare('SELECT * FROM install_reports ORDER BY submitted_at DESC');
    this.selectByStatus = connection.prepare(
      'SELECT * FROM install_reports WHERE status = ? ORDER BY submitted_at DESC',
    );
  }

  async findById(id: string): Promise<InstallReport | null> {
    const row = this.selectById.get(id) as ReportRow | undefined;
    return row ? toReport(row) : null;
  }

  async list(status?: ReportStatus, city?: string): Promise<readonly InstallReport[]> {
    const rows = (status ? this.selectByStatus.all(status) : this.selectAll.all()) as ReportRow[];
    const reports = rows.map(toReport);
    return city ? reports.filter((report) => report.payload.city === city) : reports;
  }

  async save(report: InstallReport): Promise<void> {
    this.insert.run({
      id: report.id,
      payload: JSON.stringify(report.payload),
      status: report.status,
      source: report.source,
      submitter_json: report.submitter ? JSON.stringify(report.submitter) : null,
      submitted_at: report.submittedAt.toISOString(),
      reviewed_at: report.reviewedAt ? report.reviewedAt.toISOString() : null,
      review_note: report.reviewNote ?? null,
    });
  }

  async count(): Promise<number> {
    const rows = this.selectAll.all() as ReportRow[];
    return rows.length;
  }
}

function toReport(row: ReportRow): InstallReport {
  const props: InstallReportProps = {
    id: row.id,
    payload: JSON.parse(row.payload) as InstallReport['payload'],
    status: row.status as ReportStatus,
    source: row.source as InstallReportProps['source'],
    submitter: row.submitter_json ? (JSON.parse(row.submitter_json) as Submitter) : undefined,
    submittedAt: new Date(row.submitted_at),
    reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : undefined,
    reviewNote: row.review_note ?? undefined,
  };
  return InstallReport.create(props);
}
