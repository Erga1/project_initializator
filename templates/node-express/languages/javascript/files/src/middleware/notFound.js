import { NotFoundError } from '../shared/errors/AppError.js';

export function notFound(request, _response, next) {
  next(new NotFoundError(`Route ${request.method} ${request.originalUrl}`));
}
