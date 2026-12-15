import { Module, type Provider } from '@nestjs/common';
import {
  API_CLIENT_REPOSITORY,
  CITY_REPOSITORY,
  CLOCK,
  ID_GENERATOR,
  KEY_HASHER,
  REPORT_REPOSITORY,
} from './application/tokens';
import type { Clock, IdGenerator } from './application/ports';
import { AuthenticateApiKeyUseCase } from './application/api-keys/authenticate-api-key.use-case';
import { IssueApiKeyUseCase } from './application/api-keys/issue-api-key.use-case';
import { IngestInstallReportUseCase } from './application/reports/ingest-install-report.use-case';
import { GetCityUseCase } from './application/solar/get-city.use-case';
import { ListCitiesUseCase } from './application/solar/list-cities.use-case';
import { SizeSystemUseCase } from './application/solar/size-system.use-case';
import { ListInstallReportsUseCase } from './application/reports/list-install-reports.use-case';
import { ReviewInstallReportUseCase } from './application/reports/review-install-report.use-case';
import { SubmitInstallReportUseCase } from './application/reports/submit-install-report.use-case';
import type { ApiClientRepository } from './domain/repositories/api-client-repository';
import type { CityRepository } from './domain/repositories/city-repository';
import type { InstallReportRepository } from './domain/repositories/install-report-repository';
import { CryptoIdGenerator } from './infrastructure/id/crypto-id-generator';
import { PersistenceModule } from './infrastructure/persistence/persistence.module';
import { RateLimiterService } from './infrastructure/rate-limit/rate-limiter.service';
import { Sha256KeyHasher } from './infrastructure/security/sha256-key-hasher';
import { SystemClock } from './infrastructure/time/system-clock';
import { AdminController } from './presentation/controllers/admin.controller';
import { HealthController } from './presentation/controllers/health.controller';
import { ReportsController } from './presentation/controllers/reports.controller';
import { SolarController } from './presentation/controllers/solar.controller';
import { AdminGuard } from './presentation/guards/admin.guard';
import { ApiKeyGuard } from './presentation/guards/api-key.guard';
import { RateLimitGuard } from './presentation/guards/rate-limit.guard';
import { DemoSeeder } from './bootstrap/demo-seeder';

/**
 * جذر التركيب — المكان الوحيد الذي يجمع فيه كل شيء.
 * حالات الاستخدام تُصنع بمصانع صريحة (لا تعرف أبدًا اسم NestJS)،
 * والمستودعات تأتي من وحدة الثبات حسب المحرك المختار في الإعدادات.
 */
const useCaseProviders: Provider[] = [
  {
    provide: ListCitiesUseCase,
    useFactory: (cities: CityRepository, clock: Clock) => new ListCitiesUseCase({ cities, clock }),
    inject: [CITY_REPOSITORY, CLOCK],
  },
  {
    provide: GetCityUseCase,
    useFactory: (cities: CityRepository) => new GetCityUseCase({ cities }),
    inject: [CITY_REPOSITORY],
  },
  {
    provide: SizeSystemUseCase,
    useFactory: (cities: CityRepository) => new SizeSystemUseCase({ cities }),
    inject: [CITY_REPOSITORY],
  },
  {
    provide: SubmitInstallReportUseCase,
    useFactory: (reports: InstallReportRepository, clock: Clock, ids: IdGenerator) =>
      new SubmitInstallReportUseCase({ reports, clock, ids }),
    inject: [REPORT_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: IngestInstallReportUseCase,
    useFactory: (reports: InstallReportRepository, clock: Clock, ids: IdGenerator) =>
      new IngestInstallReportUseCase({ reports, clock, ids }),
    inject: [REPORT_REPOSITORY, CLOCK, ID_GENERATOR],
  },
  {
    provide: ListInstallReportsUseCase,
    useFactory: (reports: InstallReportRepository, clock: Clock) =>
      new ListInstallReportsUseCase({ reports, clock }),
    inject: [REPORT_REPOSITORY, CLOCK],
  },
  {
    provide: ReviewInstallReportUseCase,
    useFactory: (reports: InstallReportRepository, clock: Clock) =>
      new ReviewInstallReportUseCase({ reports, clock }),
    inject: [REPORT_REPOSITORY, CLOCK],
  },
  {
    provide: IssueApiKeyUseCase,
    useFactory: (
      clients: ApiClientRepository,
      clock: Clock,
      ids: IdGenerator,
      hasher: Sha256KeyHasher,
    ) => new IssueApiKeyUseCase({ clients, clock, ids, hasher }),
    inject: [API_CLIENT_REPOSITORY, CLOCK, ID_GENERATOR, KEY_HASHER],
  },
  {
    provide: AuthenticateApiKeyUseCase,
    useFactory: (clients: ApiClientRepository, clock: Clock, hasher: Sha256KeyHasher) =>
      new AuthenticateApiKeyUseCase({ clients, clock, hasher }),
    inject: [API_CLIENT_REPOSITORY, CLOCK, KEY_HASHER],
  },
];

@Module({
  imports: [PersistenceModule],
  controllers: [HealthController, SolarController, ReportsController, AdminController],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    { provide: ID_GENERATOR, useClass: CryptoIdGenerator },
    { provide: KEY_HASHER, useClass: Sha256KeyHasher },
    RateLimiterService,
    AdminGuard,
    ApiKeyGuard,
    RateLimitGuard,
    DemoSeeder,
    ...useCaseProviders,
  ],
})
export class AppModule {}
