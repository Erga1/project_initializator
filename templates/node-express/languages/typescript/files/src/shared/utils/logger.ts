import { env } from '../../config/env.js';
import { getRequestId } from './requestContext.js';

type Level = 'debug' | 'info' | 'warn' | 'error';
const LEVELS: Level[] = ['debug', 'info', 'warn', 'error'];

function emit(level: Level, message: string, metadata: Record<string, unknown>): void {
  if (LEVELS.indexOf(level) < LEVELS.indexOf(env.LOG_LEVEL)) return;
  const line = JSON.stringify({
    level,
    message,
    time: new Date().toISOString(),
    requestId: getRequestId() ?? undefined,
    ...metadata,
  });
  if (level === 'error') console.error(line);
  else console.log(line);
}

export const logger = {
  debug: (message: string, metadata: Record<string, unknown> = {}) => emit('debug', message, metadata),
  info: (message: string, metadata: Record<string, unknown> = {}) => emit('info', message, metadata),
  warn: (message: string, metadata: Record<string, unknown> = {}) => emit('warn', message, metadata),
  error: (message: string, metadata: Record<string, unknown> = {}) => emit('error', message, metadata),
};
