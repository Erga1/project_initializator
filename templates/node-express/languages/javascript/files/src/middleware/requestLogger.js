import { logger } from '../shared/utils/logger.js';

export function requestLogger(request, response, next) {
  const startedAt = performance.now();
  response.on('finish', () => {
    logger.info('http request', {
      method: request.method,
      path: request.originalUrl,
      status: response.statusCode,
      durationMs: Math.round(performance.now() - startedAt),
    });
  });
  next();
}
