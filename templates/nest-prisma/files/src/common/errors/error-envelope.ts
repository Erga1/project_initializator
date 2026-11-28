export interface ErrorEnvelope {
  type: string;
  title: string;
  status: number;
  code: string;
  message: string;
  requestId: string;
  timestamp: string;
  details?: unknown;
}

const TITLES: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  422: 'Unprocessable Content',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
  503: 'Service Unavailable',
};

const CODES: Record<number, string> = {
  400: 'VALIDATION_ERROR',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  422: 'VALIDATION_ERROR',
  429: 'RATE_LIMITED',
  500: 'INTERNAL_SERVER_ERROR',
  503: 'SERVICE_UNAVAILABLE',
};

export function codeForStatus(status: number): string {
  return CODES[status] ?? 'APPLICATION_ERROR';
}

/** RFC 7807-style body with the stable fields every client can rely on. */
export function buildErrorEnvelope(input: {
  status: number;
  code?: string;
  message: string;
  requestId: string;
  details?: unknown;
}): ErrorEnvelope {
  const code = input.code ?? codeForStatus(input.status);
  const body: ErrorEnvelope = {
    type: `urn:api:error:${code}`,
    title: TITLES[input.status] ?? 'Error',
    status: input.status,
    code,
    message: input.message,
    requestId: input.requestId,
    timestamp: new Date().toISOString(),
  };

  if (input.details !== undefined) body.details = input.details;
  return body;
}
