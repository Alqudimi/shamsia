import { Controller, Get } from '@nestjs/common';

/** فحص الحيوية — بلا بادئة v1 ولا مصادقة، لاستخدامه في موازنات الحمل والمراقبة. */
@Controller('health')
export class HealthController {
  @Get()
  health(): { status: 'ok'; service: 'shamsia' } {
    return { status: 'ok', service: 'shamsia' };
  }
}
