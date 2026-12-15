import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  APPLIANCES,
  API_VERSION,
  BATTERY_TYPES,
  CITY_CODES,
  CityProfileSchema,
  CitySchema,
  CitiesListResponseSchema,
  ListReportsQuerySchema,
  ListReportsResponseSchema,
  SizingInputSchema,
  SystemDesignSchema,
  type CitiesListResponse,
  type CityProfile,
  type ListReportsResponse,
  type MetaResponse,
  type SystemDesign,
} from '@shamsia/shared';
import { GetCityUseCase } from '../../application/solar/get-city.use-case';
import { ListCitiesUseCase } from '../../application/solar/list-cities.use-case';
import { SizeSystemUseCase } from '../../application/solar/size-system.use-case';
import { ListInstallReportsUseCase } from '../../application/reports/list-install-reports.use-case';

/**
 * نقاط الـ API العام — القراءة والتصميم مفتاحان للجميع،
 * والكتابة (التقارير) محدودة المعدل أو موثقة بمفتاح شريك.
 */
@Controller()
export class SolarController {
  constructor(
    private readonly listCities: ListCitiesUseCase,
    private readonly getCity: GetCityUseCase,
    private readonly sizeSystem: SizeSystemUseCase,
    private readonly listReports: ListInstallReportsUseCase,
  ) {}

  @Get('cities')
  async cities(): Promise<CitiesListResponse> {
    const result = await this.listCities.execute();
    return CitiesListResponseSchema.parse(result.response);
  }

  @Get('cities/:city')
  async cityProfile(@Param('city') city: string): Promise<CityProfile> {
    const validated = CitySchema.parse(city);
    const profile = await this.getCity.execute(validated);
    return CityProfileSchema.parse(profile);
  }

  @Post('size')
  async size(@Body() body: unknown): Promise<SystemDesign> {
    const input = SizingInputSchema.parse(body);
    const result = await this.sizeSystem.execute(input);
    return SystemDesignSchema.parse(result.design);
  }

  @Get('reports')
  async reports(@Query() query: Record<string, string>): Promise<ListReportsResponse> {
    const parsed = ListReportsQuerySchema.parse(query);
    const result = await this.listReports.execute({
      status: 'APPROVED',
      city: parsed.city,
      limit: parsed.limit,
    });
    return ListReportsResponseSchema.parse(result.response);
  }

  @Get('meta')
  meta(): MetaResponse {
    return {
      service: 'shamsia',
      version: API_VERSION,
      cities: CITY_CODES.length,
      appliances: APPLIANCES.length,
      batteryTypes: [...BATTERY_TYPES],
      dataSourceNote:
        'كل الأرقام المرجعية والأسعار موسومة DEMO — حتمية وتقديرية وتُستبدل ببيانات شركاء معتمدة تدريجيًا.',
    };
  }
}
