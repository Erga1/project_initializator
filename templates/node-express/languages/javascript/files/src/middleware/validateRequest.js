import { ValidationError } from '../shared/errors/AppError.js';

export function validateRequest(schema) {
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
