import type { ErrorRequestHandler } from 'express';
import { env } from '../config/env.js';
import { AppError, ValidationError } from '../shared/errors/AppError.js';
import { buildErrorResponse } from '../shared/errors/errorResponse.js';
import { logger } from '../shared/utils/logger.js';
import { getRequestId } from '../shared/utils/requestContext.js';

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  const requestId = getRequestId() ?? request.get(env.REQUEST_ID_HEADER) ?? 'unknown';
  response.setHeader(env.REQUEST_ID_HEADER, requestId);

  const parseFailure =
    typeof error === 'object' &&
    error !== null &&
    (error as { type?: string }).type === 'entity.parse.failed';
  const handled: AppError | null =
    error instanceof AppError
      ? error
      : parseFailure
        ? new ValidationError('Malformed JSON request body')
        : null;

  if (handled) {
    response.status(handled.statusCode).json(
      buildErrorResponse({
        status: handled.statusCode,
        code: handled.code,
        message: handled.message,
        requestId,
        details: handled.details,
      }),
    );
    return;
  }

  const detail = error instanceof Error ? error : new Error(String(error));
  logger.error('unhandled error', { message: detail.message, stack: detail.stack, requestId });
  response.status(500).json(
    buildErrorResponse({
      status: 500,
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
      requestId,
    }),
  );
};
