import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './shared/utils/logger.js';

const server = app.listen(env.PORT, () => {
  logger.info('server started', { port: env.PORT, environment: env.NODE_ENV });
});

let shuttingDown = false;

function shutdown(signal: string): void {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info('shutdown requested', { signal });
  server.close((error) => {
    if (error) {
      logger.error('shutdown failed', { message: error.message });
      process.exitCode = 1;
    }
    process.exit(process.exitCode ?? 0);
  });
  setTimeout(() => {
    logger.error('forced shutdown after timeout');
    process.exit(1);
  }, 10_000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
