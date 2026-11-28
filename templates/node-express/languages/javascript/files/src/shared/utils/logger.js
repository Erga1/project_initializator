import { env } from '../../config/env.js';

const LEVELS = ['debug', 'info', 'warn', 'error'];

function emit(level, message, metadata) {
  if (LEVELS.indexOf(level) < LEVELS.indexOf(env.LOG_LEVEL)) return;
  const entry = { level, message, time: new Date().toISOString(), ...metadata };
  const line = JSON.stringify(entry);
  if (level === 'error') console.error(line);
  else console.log(line);
}

export const logger = {
  debug: (message, metadata = {}) => emit('debug', message, metadata),
  info: (message, metadata = {}) => emit('info', message, metadata),
  warn: (message, metadata = {}) => emit('warn', message, metadata),
  error: (message, metadata = {}) => emit('error', message, metadata),
};
