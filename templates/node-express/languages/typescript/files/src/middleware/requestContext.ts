import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { createRequestId, withRequestId } from '../shared/utils/requestContext.js';

const SAFE_REQUEST_ID = /^[A-Za-z0-9._:-]{1,128}$/;

export const requestContext: RequestHandler = (request, response, next) => {
  const incoming = request.get(env.REQUEST_ID_HEADER);
  const requestId = incoming && SAFE_REQUEST_ID.test(incoming) ? incoming : createRequestId();

  response.setHeader(env.REQUEST_ID_HEADER, requestId);
  withRequestId(requestId, () => next());
};
