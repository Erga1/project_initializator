const TITLES = {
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

export function buildErrorResponse({ status, code, message, requestId, details }) {
  const body = {
    type: `urn:api:error:${code}`,
    title: TITLES[status] ?? 'Error',
    status,
    code,
    message,
    requestId: requestId ?? 'unknown',
    timestamp: new Date().toISOString(),
  };

  if (details !== undefined) body.details = details;
  return body;
}
