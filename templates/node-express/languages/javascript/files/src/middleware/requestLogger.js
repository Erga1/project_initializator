import { logger } from '../shared/utils/logger.js';
import { getRequestId } from '../shared/utils/requestContext.js';

export function requestLogger(request, response, next) {
  const startedAt = performance.now();
  response.on('finish', () => {
    logger.info('http request', {
      method: request.method,
      path: request.originalUrl,
      status: response.statusCode,
      requestId: getRequestId() ?? undefined,
      durationMs: Math.round(performance.now() - startedAt),
    });
  });
  next();
}
