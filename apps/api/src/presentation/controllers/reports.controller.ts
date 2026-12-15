import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { CreateInstallReportSchema } from '@shamsia/shared';
import { AuthenticationError } from '../../domain/errors';
import { IngestInstallReportUseCase } from '../../application/reports/ingest-install-report.use-case';
import { SubmitInstallReportUseCase } from '../../application/reports/submit-install-report.use-case';
import { ApiKeyGuard } from '../guards/api-key.guard';
import { RateLimitGuard } from '../guards/rate-limit.guard';

/**
 * نقطة استقبال تقارير التركيب:
 * - POST /reports: عام، محدود المعدل، يُخزن قيد المراجعة.
 * - POST /reports/ingest: شركاء موثوقون بمفتاح API، ينشر مباشرة.
 */
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly submitReport: SubmitInstallReportUseCase,
    private readonly ingestVerified: IngestInstallReportUseCase,
  ) {}

  @Post()
  @UseGuards(RateLimitGuard)
  async submit(@Body() body: unknown): Promise<{ id: string }> {
    return this.submitReport.execute(CreateInstallReportSchema.parse(body));
  }

  @Post('ingest')
  @UseGuards(ApiKeyGuard)
  async ingest(@Req() request: FastifyRequest, @Body() body: unknown): Promise<{ id: string; status: string }> {
    const client = request.client;
    if (!client) {
      throw new AuthenticationError('لم يتم توثيق العميل');
    }
    return this.ingestVerified.execute({ clientId: client.id, dto: CreateInstallReportSchema.parse(body) });
  }
}
