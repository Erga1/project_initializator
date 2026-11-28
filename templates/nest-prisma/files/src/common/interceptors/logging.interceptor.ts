import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import { JsonLogger } from '../logger/json-logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: JsonLogger = new JsonLogger()) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const startedAt = Date.now();

    return next.handle().pipe(
      tap({
        next: () =>
          this.logger.write('HTTP request completed', {
            method: request.method,
            path: request.url,
            status: response.statusCode,
            durationMs: Date.now() - startedAt,
          }),
        error: (error: unknown) =>
          this.logger.write(
            'HTTP request failed',
            {
              method: request.method,
              path: request.url,
              status: error instanceof HttpException ? error.getStatus() : 500,
              durationMs: Date.now() - startedAt,
            },
            'warn',
          ),
      }),
    );
  }
}
