import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { ValidationError } from '../shared/errors/AppError.js';

interface RequestSchemas {
  body: ZodType;
  params: ZodType;
}

export function validateRequest(schema: RequestSchemas): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse({ body: request.body, params: request.params });
    if (!result.success) {
      next(
        new ValidationError(
          'Request validation failed',
          result.error.issues.map((issue) => ({
            path: issue.path.join('.'),
            message: issue.message,
          })),
        ),
      );
      return;
    }
    request.body = result.data.body;
    request.params = result.data.params;
    next();
  };
}
