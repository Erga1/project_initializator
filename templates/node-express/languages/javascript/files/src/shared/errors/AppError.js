export class AppError extends Error {
  constructor(statusCode, message, code = 'APPLICATION_ERROR', details) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace?.(this, new.target);
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(404, `${resource} not found`, 'NOT_FOUND');
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Invalid request', details) {
    super(400, message, 'VALIDATION_ERROR', details);
  }
}
