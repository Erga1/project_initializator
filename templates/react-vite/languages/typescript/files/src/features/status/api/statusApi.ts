import { request } from '@/lib/api-client';
import type { ServiceStatus } from '../types';

export interface StatusRequestOptions {
  signal?: AbortSignal;
}

/** Fetches the backend health payload through the shared API client. */
export function getServiceStatus(options: StatusRequestOptions = {}): Promise<ServiceStatus> {
  return request<ServiceStatus>('health', options);
}
