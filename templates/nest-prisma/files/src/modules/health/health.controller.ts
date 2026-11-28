import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { HealthResult, HealthService, LivenessResult, ReadinessResult } from './health.service';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Public()
  @Get()
  check(): Promise<HealthResult> {
    return this.healthService.check();
  }

  @Public()
  @Get('live')
  liveness(): LivenessResult {
    return this.healthService.liveness();
  }

  @Public()
  @Get('ready')
  async readiness(): Promise<ReadinessResult> {
    const result = await this.healthService.readiness();
    if (result.database !== 'up') {
      throw new ServiceUnavailableException('Database is not reachable');
    }
    return result;
  }
}
