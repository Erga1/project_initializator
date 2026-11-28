import { INestApplication, RequestMethod, ValidationPipe, VersioningType } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { HttpExceptionFilter } from '../src/common/filters/http-exception.filter';
import { requestContextMiddleware } from '../src/common/middleware/request-context.middleware';
import { PrismaService } from '../src/prisma/prisma.service';

describe('Mobile API (e2e)', () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    process.env.DATABASE_URL ||= 'postgresql://postgres:postgres@localhost:5432/test?schema=public';
    process.env.JWT_ACCESS_SECRET ||= 'test-secret-with-more-than-thirty-two-characters';

    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        isHealthy: jest.fn().mockResolvedValue(true),
        onModuleInit: jest.fn(),
        onModuleDestroy: jest.fn(),
        user: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
        refreshToken: {
          findUnique: jest.fn(),
          create: jest.fn(),
          delete: jest.fn(),
          deleteMany: jest.fn(),
        },
        deviceToken: { upsert: jest.fn(), deleteMany: jest.fn() },
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api', { exclude: [{ path: 'health', method: RequestMethod.ALL }] });
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.use(requestContextMiddleware);
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
    await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address();
    if (!address || typeof address === 'string') throw new Error('Could not bind test server');
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await app.close();
  });

  it('exposes an unversioned health endpoint', async () => {
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);
    const body = (await response.json()) as { status: string };
    expect(body.status).toBe('ok');
  });

  it('exposes liveness and readiness probes', async () => {
    for (const probe of ['live', 'ready']) {
      const response = await fetch(`${baseUrl}/health/${probe}`);
      expect(response.status).toBe(200);
      const body = (await response.json()) as { status: string };
      expect(body.status).toBe('ok');
    }
  });

  it('echoes the correlation ID in structured error responses', async () => {
    const response = await fetch(`${baseUrl}/api/v1/users/me`, {
      headers: { 'X-Request-Id': 'trace-mobile-123' },
    });
    expect(response.status).toBe(401);
    expect(response.headers.get('x-request-id')).toBe('trace-mobile-123');
    const body = (await response.json()) as {
      code: string;
      requestId: string;
      status: number;
      timestamp: string;
    };
    expect(body).toMatchObject({
      code: 'UNAUTHORIZED',
      requestId: 'trace-mobile-123',
      status: 401,
    });
    expect(body.timestamp).toBeDefined();
  });

  it('protects versioned profile routes', async () => {
    const response = await fetch(`${baseUrl}/api/v1/users/me`);
    expect(response.status).toBe(401);
  });

  it('validates registration input', async () => {
    const response = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'bad', password: 'short' }),
    });
    expect(response.status).toBe(400);
    const body = (await response.json()) as { code: string; details: unknown };
    expect(body.code).toBe('VALIDATION_ERROR');
    expect(body.details).toBeDefined();
  });
});
