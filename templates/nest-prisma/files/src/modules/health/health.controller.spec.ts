import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;
  const prisma = { isHealthy: jest.fn() };

  beforeEach(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    controller = moduleRef.get(HealthController);
  });

  it('reports ok when the database is reachable', async () => {
    prisma.isHealthy.mockResolvedValue(true);
    const result = await controller.check();
    expect(result.status).toBe('ok');
    expect(result.database).toBe('up');
  });

  it('reports degraded when the database is unreachable', async () => {
    prisma.isHealthy.mockResolvedValue(false);
    const result = await controller.check();
    expect(result.status).toBe('degraded');
    expect(result.database).toBe('down');
  });

  it('liveness does not depend on the database', () => {
    prisma.isHealthy.mockReset();
    expect(controller.liveness().status).toBe('ok');
    expect(prisma.isHealthy).not.toHaveBeenCalled();
  });

  it('readiness checks the database and fails closed', async () => {
    prisma.isHealthy.mockResolvedValue(true);
    await expect(controller.readiness()).resolves.toMatchObject({ database: 'up' });

    prisma.isHealthy.mockResolvedValue(false);
    await expect(controller.readiness()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
