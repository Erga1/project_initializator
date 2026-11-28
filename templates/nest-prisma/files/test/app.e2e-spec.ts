import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { requestContextMiddleware } from '../src/common/middleware/request-context.middleware';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Application (e2e)', () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    process.env.DATABASE_URL ||= 'postgresql://postgres:postgres@localhost:5432/test?schema=public';
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        isHealthy: jest.fn().mockResolvedValue(true),
        onModuleInit: jest.fn(),
        onModuleDestroy: jest.fn(),
        user: {
          findMany: jest.fn().mockResolvedValue([]),
          findUnique: jest.fn(),
          count: jest.fn().mockResolvedValue(0),
          create: jest.fn(),
          update: jest.fn(),
          delete: jest.fn(),
        },
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.use(requestContextMiddleware);
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
    await app.listen(0, '127.0.0.1');
    const server = app.getHttpServer();
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Could not bind test server');
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  it('exposes an unversioned health endpoint', async () => {
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { status: string; database: string };
    expect(body.status).toBe('ok');
    expect(body.database).toBe('up');
  });

  it('exposes unversioned liveness and readiness probes', async () => {
    for (const probe of ['live', 'ready']) {
      const response = await fetch(`${baseUrl}/health/${probe}`);
      expect(response.status).toBe(200);
      const body = (await response.json()) as { status: string };
      expect(body.status).toBe('ok');
    }
  });

  it('echoes a caller-provided request ID on errors', async () => {
    const response = await fetch(`${baseUrl}/missing`, {
      headers: { 'X-Request-Id': 'trace-123' },
    });
    expect(response.status).toBe(404);
    expect(response.headers.get('x-request-id')).toBe('trace-123');
    const body = (await response.json()) as {
      code: string;
      requestId: string;
      status: number;
      timestamp: string;
    };
    expect(body).toMatchObject({
      code: 'NOT_FOUND',
      requestId: 'trace-123',
      status: 404,
    });
    expect(body.timestamp).toBeDefined();
  });

  it('exposes versioned users routes', async () => {
    const response = await fetch(`${baseUrl}/api/v1/users`);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { items: unknown[]; total: number };
    expect(body.items).toEqual([]);
    expect(body.total).toBe(0);
  });
});
