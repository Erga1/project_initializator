import { request } from '@/lib/api-client';

/** Fetches the backend health payload through the shared API client. */
export function getServiceStatus(options = {}) {
  return request('health', options);
}
