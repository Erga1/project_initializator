import type { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { JsonLogger } from '../logger/json-logger.service';

/** Drains HTTP connections, closes Nest modules (including the Prisma pool), then exits. */
export function enableGracefulShutdown(
  app: INestApplication,
  logger: JsonLogger,
  timeoutMs = 10_000,
): void {
  let shuttingDown = false;

  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.write('Graceful shutdown started', { signal }, 'warn');

    const server = app.getHttpServer() as Server;
    const forceTimeout = setTimeout(() => {
      logger.write('Forced shutdown after timeout', { signal, timeoutMs }, 'error');
      server.closeAllConnections?.();
      process.exit(1);
    }, timeoutMs);
    forceTimeout.unref();

    server.closeIdleConnections?.();
    try {
      // onModuleDestroy hooks close the Prisma connection pool.
      await app.close();
      clearTimeout(forceTimeout);
      logger.write('Graceful shutdown complete', { signal });
      process.exitCode = 0;
    } catch (error) {
      clearTimeout(forceTimeout);
      logger.write(
        'Graceful shutdown failed',
        { signal, error: error instanceof Error ? error.message : String(error) },
        'error',
      );
      process.exitCode = 1;
    }
  };

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
}
