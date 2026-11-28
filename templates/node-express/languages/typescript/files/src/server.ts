import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './shared/utils/logger.js';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const server = app.listen(env.PORT, () => {
  logger.info('server started', {
    port: env.PORT,
    environment: env.NODE_ENV,
    requestIdHeader: env.REQUEST_ID_HEADER,
  });
});

let shuttingDown = false;

function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.warn('graceful shutdown started', { signal });

  const forceTimeout = setTimeout(() => {
    logger.error('forced shutdown after timeout', { timeoutMs: SHUTDOWN_TIMEOUT_MS });
    server.closeAllConnections();
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS);
  forceTimeout.unref();

  // Stop accepting new connections, drain idle ones, then wait for in-flight requests.
  server.close((error) => {
    clearTimeout(forceTimeout);
    if (error) {
      logger.error('shutdown failed', { message: error.message });
      process.exitCode = 1;
    } else {
      logger.info('shutdown complete', { signal });
    }
  });
  server.closeIdleConnections();
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
