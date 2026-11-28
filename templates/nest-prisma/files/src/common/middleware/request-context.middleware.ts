import type { NextFunction, Request, Response } from 'express';
import { newRequestId, requestContextStorage } from '../logger/json-logger.service';

const SAFE_REQUEST_ID = /^[A-Za-z0-9._:-]{1,128}$/;

function headerName(): string {
  return process.env.REQUEST_ID_HEADER ?? 'X-Request-Id';
}

/** Reads or creates a correlation ID, echoes it on the response, and propagates it via ALS. */
export function requestContextMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const header = headerName();
  const incoming = request.get(header);
  const requestId = incoming && SAFE_REQUEST_ID.test(incoming) ? incoming : newRequestId();

  response.setHeader(header, requestId);
  requestContextStorage.run({ requestId }, () => next());
}
