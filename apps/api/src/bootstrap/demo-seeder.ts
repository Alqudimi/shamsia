import { Inject, Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { APP_CONFIG, REPORT_REPOSITORY } from '../application/tokens';
import type { AppConfig } from '../config/config.provider';
import type { InstallReportRepository } from '../domain/repositories/install-report-repository';
import { DEMO_INSTALL_REPORTS } from './demo-data';
import { InstallReport } from '../domain/entities/install-report';

/**
 * زرع البيانات التجريبية عند الإقلاع — idempotent: يتخطى الزرع
 * إذا كان المستودع يحتوي أي تقرير سابقًا. كل البيانات موسومة DEMO.
 */
@Injectable()
export class DemoSeeder implements OnModuleInit {
  constructor(
    @Inject(REPORT_REPOSITORY) private readonly reports: InstallReportRepository,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  async onModuleInit(): Promise<void> {
    if (!this.config.SEED_DEMO) {
      Logger.log('زرع البيانات التجريبية معطل (SEED_DEMO=false)', 'ShamsiaSeed');
      return;
    }
    const existing = await this.reports.count();
    if (existing > 0) {
      Logger.log(`المستودع يحتوي ${existing} تقريرًا — تخطي زرع البيانات التجريبية`, 'ShamsiaSeed');
      return;
    }
    for (const demo of DEMO_INSTALL_REPORTS) {
      const report = InstallReport.create({
        id: demo.id,
        payload: demo.payload,
        status: 'APPROVED',
        source: 'DEMO',
        submittedAt: new Date(demo.submittedAtIso),
      });
      await this.reports.save(report);
    }
    Logger.log(`تم زرع ${DEMO_INSTALL_REPORTS.length} تقرير تركيب تجريبي (DEMO)`, 'ShamsiaSeed');
  }
}
