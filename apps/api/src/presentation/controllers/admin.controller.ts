import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import {
  IssueApiKeyBodySchema,
  ListReportsQuerySchema,
  ReviewDecisionSchema,
  ReviewReportBodySchema,
  type ListReportsResponse,
} from '@shamsia/shared';
import { IssueApiKeyUseCase } from '../../application/api-keys/issue-api-key.use-case';
import { ListInstallReportsUseCase } from '../../application/reports/list-install-reports.use-case';
import { ReviewInstallReportUseCase } from '../../application/reports/review-install-report.use-case';
import { AdminGuard } from '../guards/admin.guard';

/**
 * مسارات الإدارة — محمية برمز Bearer (ADMIN_TOKEN):
 * مراجعة التقارير وإصدار مفاتيح الشركاء.
 */
@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    private readonly listReports: ListInstallReportsUseCase,
    private readonly reviewReport: ReviewInstallReportUseCase,
    private readonly issueApiKey: IssueApiKeyUseCase,
  ) {}

  @Get('reports')
  async allReports(@Query() query: Record<string, string>): Promise<ListReportsResponse> {
    const parsed = ListReportsQuerySchema.parse(query);
    return (
      await this.listReports.execute({ city: parsed.city, limit: parsed.limit })
    ).response;
  }

  @Post('reports/:id/approve')
  async approve(@Param('id') id: string, @Body() body: unknown): Promise<{ id: string; status: string }> {
    const { note } = ReviewReportBodySchema.parse(body ?? {});
    return this.reviewReport.execute({ id, decision: ReviewDecisionSchema.Values.APPROVED, note });
  }

  @Post('reports/:id/reject')
  async reject(@Param('id') id: string, @Body() body: unknown): Promise<{ id: string; status: string }> {
    const { note } = ReviewReportBodySchema.parse(body ?? {});
    return this.reviewReport.execute({ id, decision: ReviewDecisionSchema.Values.REJECTED, note });
  }

  @Post('api-keys')
  async issueKey(@Body() body: unknown): Promise<{ id: string; label: string; apiKey: string }> {
    const { label } = IssueApiKeyBodySchema.parse(body);
    return this.issueApiKey.execute({ label });
  }
}
