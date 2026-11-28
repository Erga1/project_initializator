import { api } from '../../../shared/api/client';

export interface HomeSummary {
  headline: string;
  message: string;
  updatedAt: string;
}

interface SummaryResponse {
  headline?: unknown;
  message?: unknown;
  updatedAt?: unknown;
}

export async function fetchSummary(): Promise<HomeSummary> {
  const response = await api.get<SummaryResponse>('/home/summary');
  return {
    headline:
      typeof response?.headline === 'string' && response.headline.trim()
        ? response.headline.trim()
        : 'Welcome',
    message:
      typeof response?.message === 'string' && response.message.trim()
        ? response.message.trim()
        : 'Your app is ready to grow.',
    updatedAt: typeof response?.updatedAt === 'string' ? response.updatedAt : new Date().toISOString(),
  };
}
