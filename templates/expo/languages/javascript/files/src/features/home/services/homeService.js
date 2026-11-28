import { api } from '../../../shared/api/client';

export async function fetchSummary() {
  const response = await api.get('/home/summary');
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
