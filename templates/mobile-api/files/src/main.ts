import { RequestMethod, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { enableGracefulShutdown } from './common/lifecycle/graceful-shutdown';
import { JsonLogger } from './common/logger/json-logger.service';
import { requestContextMiddleware } from './common/middleware/request-context.middleware';

async function bootstrap(): Promise<void> {
  const logger = new JsonLogger();
  const app = await NestFactory.create(AppModule, { logger });
  const config = app.get(ConfigService);

  app.use(requestContextMiddleware);
  app.use(helmet());
  app.enableCors({ origin: config.get<string>('CORS_ORIGIN') ?? 'http://localhost:5173' });
  // Versioned prefix so old app releases keep working while you ship /api/v2 later.
  app.setGlobalPrefix('api', {
    exclude: [
      { path: 'health', method: RequestMethod.ALL },
      { path: 'health/live', method: RequestMethod.ALL },
      { path: 'health/ready', method: RequestMethod.ALL },
    ],
  });
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter(logger));
  app.useGlobalInterceptors(new LoggingInterceptor(logger), new TransformInterceptor());

  await app.listen(config.get<number>('PORT') ?? 3000);
  logger.write('Server started', {
    port: config.get<number>('PORT') ?? 3000,
    environment: process.env.NODE_ENV ?? 'development',
  });
  enableGracefulShutdown(app, logger);
}

void bootstrap();
