import { Inject, Module, type OnModuleDestroy } from '@nestjs/common';
import { provideConfig } from '../../config/config.provider';
import type { AppConfig } from '../../config/config.provider';
import {
  API_CLIENT_REPOSITORY,
  APP_CONFIG,
  CITY_REPOSITORY,
  REPORT_REPOSITORY,
} from '../../application/tokens';
import { InMemoryApiClientRepository } from './memory/memory-api-client.repository';
import { InMemoryInstallReportRepository } from './memory/memory-install-report.repository';
import { SqliteApiClientRepository } from './sqlite/sqlite-api-client.repository';
import { SqliteConnection } from './sqlite/sqlite-connection';
import { SqliteInstallReportRepository } from './sqlite/sqlite-install-report.repository';
import { ensureSchema } from './sqlite/sqlite-schema';
import { StaticCityRepository } from './static-city.repository';

/** رمز اتصال SQLite — لا يُستخدم خارج هذه الوحدة. */
export const SQLITE_CONNECTION = Symbol('SQLITE_CONNECTION');

/**
 * جذر التركيب للثبات (Persistence) — يختار المحرك من الإعدادات:
 * SQLite في الإنتاج والذاكرة في الاختبارات، دون تغيير سطر واحد في منطق الأعمال.
 * المدن مرجعية ثابتة من الكود في كلا الوضعين (StaticCityRepository).
 */
@Module({
  providers: [
    {
      provide: APP_CONFIG,
      useFactory: provideConfig,
    },
    {
      provide: SQLITE_CONNECTION,
      useFactory: (config: AppConfig): SqliteConnection | null => {
        if (config.PERSISTENCE !== 'sqlite') {
          return null;
        }
        const connection = new SqliteConnection(config.DB_PATH);
        ensureSchema(connection);
        return connection;
      },
      inject: [APP_CONFIG],
    },
    {
      provide: CITY_REPOSITORY,
      useFactory: () => new StaticCityRepository(),
    },
    {
      provide: REPORT_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection
          ? new SqliteInstallReportRepository(connection)
          : new InMemoryInstallReportRepository(),
      inject: [SQLITE_CONNECTION],
    },
    {
      provide: API_CLIENT_REPOSITORY,
      useFactory: (connection: SqliteConnection | null) =>
        connection
          ? new SqliteApiClientRepository(connection)
          : new InMemoryApiClientRepository(),
      inject: [SQLITE_CONNECTION],
    },
  ],
  exports: [APP_CONFIG, CITY_REPOSITORY, REPORT_REPOSITORY, API_CLIENT_REPOSITORY],
})
export class PersistenceModule implements OnModuleDestroy {
  constructor(
    @Inject(SQLITE_CONNECTION)
    private readonly connection: SqliteConnection | null,
  ) {}

  onModuleDestroy(): void {
    this.connection?.close();
  }
}
