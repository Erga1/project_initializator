import { AppError } from '../shared/errors/AppError.js';
import { logger } from '../shared/utils/logger.js';

export function errorHandler(error, _request, response, _next) {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) },
    });
    return;
  }

  logger.error('unhandled error', { message: error.message, stack: error.stack });
  response.status(500).json({
    error: { code: 'INTERNAL_SERVER_ERROR', message: 'Internal server error' },
  });
}
