export interface ErrorResponse {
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

export function buildErrorResponse(input: {
  status: number;
  code: string;
  message: string;
  requestId?: string | null;
  details?: unknown;
}): ErrorResponse {
  const body: ErrorResponse = {
    type: `urn:api:error:${input.code}`,
    title: TITLES[input.status] ?? 'Error',
    status: input.status,
    code: input.code,
    message: input.message,
    requestId: input.requestId ?? 'unknown',
    timestamp: new Date().toISOString(),
  };

  if (input.details !== undefined) body.details = input.details;
  return body;
}
