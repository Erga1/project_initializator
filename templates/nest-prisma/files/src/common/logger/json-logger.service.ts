import { Injectable, type LoggerService } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

interface RequestStore {
  requestId: string;
}

/** Propagates the correlation ID through async handlers, interceptors, and filters. */
export const requestContextStorage = new AsyncLocalStorage<RequestStore>();

export function newRequestId(): string {
  return randomUUID();
}

export function getRequestId(): string | null {
  return requestContextStorage.getStore()?.requestId ?? null;
}

const LEVEL_WEIGHT: Record<string, number> = {
  debug: 10,
  verbose: 20,
  info: 30,
  warn: 40,
  error: 50,
  fatal: 60,
};

@Injectable()
export class JsonLogger implements LoggerService {
  private context?: string;

  setContext(context: string): void {
    this.context = context;
  }

  /** Structured entry: use `event` for the operation and `metadata` for typed fields. */
  write(event: string, metadata: Record<string, unknown> = {}, level = 'info'): void {
    const threshold = LEVEL_WEIGHT[process.env.LOG_LEVEL ?? 'info'] ?? LEVEL_WEIGHT.info;
    if ((LEVEL_WEIGHT[level] ?? LEVEL_WEIGHT.info) < threshold) return;

    const entry = {
      level,
      time: new Date().toISOString(),
      event,
      requestId: getRequestId() ?? undefined,
      ...(this.context ? { context: this.context } : {}),
      ...metadata,
    };
    const line = `${JSON.stringify(entry)}\n`;
    if (level === 'error' || level === 'fatal') process.stderr.write(line);
    else process.stdout.write(line);
  }

  log(message: unknown, ...optionalParams: unknown[]): void {
    this.capture('info', message, optionalParams);
  }

  error(message: unknown, ...optionalParams: unknown[]): void {
    this.capture('error', message, optionalParams);
  }

  warn(message: unknown, ...optionalParams: unknown[]): void {
    this.capture('warn', message, optionalParams);
  }

  debug(message: unknown, ...optionalParams: unknown[]): void {
    this.capture('debug', message, optionalParams);
  }

  verbose(message: unknown, ...optionalParams: unknown[]): void {
    this.capture('verbose', message, optionalParams);
  }

  private capture(level: string, message: unknown, params: unknown[]): void {
    const context = params.find(
      (item): item is string => typeof item === 'string' && !item.includes('\n'),
    );
    const stack = params.find(
      (item): item is string => typeof item === 'string' && item.includes('\n'),
    );
    this.write(
      typeof message === 'string' ? message : 'message',
      {
        ...(typeof message === 'object' && message !== null ? { payload: message } : {}),
        ...(context ? { context } : {}),
        ...(stack ? { stack } : {}),
      },
      level,
    );
  }
}
