import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import type { Request } from 'express';
import { Observable, map } from 'rxjs';
import { getRequestId } from '../logger/json-logger.service';

export interface ApiResponse<T> {
  data: T;
  meta: {
    timestamp: string;
    path: string;
    requestId: string;
  };
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest<Request>();
    return next.handle().pipe(
      map((data) => ({
        data,
        meta: {
          timestamp: new Date().toISOString(),
          path: request.url,
          requestId:
            getRequestId() ??
            (typeof request.headers['x-request-id'] === 'string'
              ? request.headers['x-request-id']
              : 'unknown'),
        },
      })),
    );
  }
}
