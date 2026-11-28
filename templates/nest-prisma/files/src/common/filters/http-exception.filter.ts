import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { buildErrorEnvelope, codeForStatus } from '../errors/error-envelope';
import { JsonLogger, getRequestId } from '../logger/json-logger.service';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: JsonLogger = new JsonLogger()) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = isHttpException ? exception.getResponse() : 'Internal server error';
    const payloadObject =
      typeof payload === 'object' && payload !== null
        ? (payload as { code?: string; message?: string | string[]; error?: string })
        : undefined;
    const messages = Array.isArray(payloadObject?.message)
      ? payloadObject.message
      : payloadObject?.message
        ? [payloadObject.message]
        : typeof payload === 'string'
          ? [payload]
          : [];
    const message =
      messages[0] ??
      payloadObject?.error ??
      (status >= 500 ? 'Internal server error' : 'Request failed');
    const code = payloadObject?.code ?? codeForStatus(status);
    const requestId =
      getRequestId() ??
      (typeof request.headers['x-request-id'] === 'string'
        ? request.headers['x-request-id']
        : 'unknown');

    response.setHeader(process.env.REQUEST_ID_HEADER ?? 'X-Request-Id', requestId);

    this.logger.write(
      status >= 500 ? 'HTTP request failed' : 'HTTP request rejected',
      {
        method: request.method,
        path: request.url,
        status,
        code,
        requestId,
        ...(status >= 500 && exception instanceof Error ? { stack: exception.stack } : {}),
      },
      status >= 500 ? 'error' : 'warn',
    );

    response.status(status).json(
      buildErrorEnvelope({
        status,
        code,
        message,
        requestId,
        ...(messages.length > 1 || payloadObject?.message !== undefined
          ? { details: messages }
          : {}),
      }),
    );
  }
}
