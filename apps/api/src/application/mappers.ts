import { cityAr } from '@shamsia/shared';
import type { InstallReportDto } from '@shamsia/shared';
import type { InstallReport } from '../domain/entities/install-report';

/** مخططات التحويل من كيانات النطاق إلى عقود العميل — الطبقة الوحيدة التي تعرف الاثنين. */

export function toInstallReportDto(report: InstallReport): InstallReportDto {
  const payload = report.payload;
  return {
    id: report.id,
    city: payload.city,
    cityAr: cityAr(payload.city),
    systemKw: payload.systemKw,
    batteryKwh: payload.batteryKwh,
    totalCostYer: payload.totalCostYer,
    costPerKwYer: Math.round(payload.totalCostYer / payload.systemKw),
    installerName: payload.installerName ?? report.submitter?.name,
    notes: payload.notes,
    source: report.source,
    recordedAt: report.submittedAt.toISOString(),
  };
}
