import type { ErrorRequestHandler } from 'express';
import { AppError } from '../shared/errors/AppError.js';
import { logger } from '../shared/utils/logger.js';

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details === undefined ? {} : { details: error.details }),
      },
    });
    return;
  }

  const detail = error instanceof Error ? error : new Error(String(error));
  logger.error('unhandled error', { message: detail.message, stack: detail.stack });
  response.status(500).json({
    error: { code: 'INTERNAL_SERVER_ERROR', message: 'Internal server error' },
  });
};
