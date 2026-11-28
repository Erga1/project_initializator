import { RequestMethod, ValidationPipe, VersioningType } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { enableGracefulShutdown } from './common/lifecycle/graceful-shutdown';
import { JsonLogger } from './common/logger/json-logger.service';
import { requestContextMiddleware } from './common/middleware/request-context.middleware';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap(): Promise<void> {
  const logger = new JsonLogger();
  const app = await NestFactory.create(AppModule, { logger });
  const config = app.get(ConfigService);
  const prefix = config.get<string>('app.apiPrefix') ?? 'api';

  app.use(requestContextMiddleware);
  app.use(helmet());
  app.enableCors({ origin: config.get<string>('app.corsOrigin') });
  app.setGlobalPrefix(prefix, {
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
  app.useGlobalInterceptors(new LoggingInterceptor(logger));

  const port = config.get<number>('app.port') ?? 3000;
  await app.listen(port);
  logger.write('Server started', { port, environment: process.env.NODE_ENV ?? 'development' });
  enableGracefulShutdown(app, logger);
}

void bootstrap();
