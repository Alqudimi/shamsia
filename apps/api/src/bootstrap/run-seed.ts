import 'reflect-metadata';
import { provideConfig } from '../config/config.provider';
import { SqliteConnection } from '../infrastructure/persistence/sqlite/sqlite-connection';
import { ensureSchema } from '../infrastructure/persistence/sqlite/sqlite-schema';
import { SqliteInstallReportRepository } from '../infrastructure/persistence/sqlite/sqlite-install-report.repository';
import { DEMO_INSTALL_REPORTS } from './demo-data';
import { InstallReport } from '../domain/entities/install-report';

/**
 * أداة زرع يدوية: npm run seed -w apps/api
 * تزرع البيانات التجريبية في قاعدة SQLite المحددة في DB_PATH.
 */
async function main(): Promise<void> {
  const config = provideConfig();
  const connection = new SqliteConnection(config.DB_PATH);
  ensureSchema(connection);
  const repository = new SqliteInstallReportRepository(connection);

  for (const demo of DEMO_INSTALL_REPORTS) {
    const report = InstallReport.create({
      id: demo.id,
      payload: demo.payload,
      status: 'APPROVED',
      source: 'DEMO',
      submittedAt: new Date(demo.submittedAtIso),
    });
    await repository.save(report);
  }

  console.log(`تم زرع ${DEMO_INSTALL_REPORTS.length} تقريرًا تجريبيًا في ${config.DB_PATH}`);
  connection.close();
}

void main();
