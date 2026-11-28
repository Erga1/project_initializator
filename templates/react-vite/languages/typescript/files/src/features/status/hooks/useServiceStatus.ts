import { useCallback, useEffect, useState } from 'react';
import { getServiceStatus, type StatusRequestOptions } from '../api/statusApi';
import type { ServiceStatus } from '../types';

type StatusFetcher = (options?: StatusRequestOptions) => Promise<ServiceStatus>;

export interface UseServiceStatusResult {
  status: ServiceStatus | null;
  error: string | null;
  loading: boolean;
  reload: () => void;
}

export function useServiceStatus(fetcher: StatusFetcher = getServiceStatus): UseServiceStatusResult {
  const [status, setStatus] = useState<ServiceStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);

      try {
        const data = await fetcher({ signal });
        if (!signal?.aborted) setStatus(data);
      } catch (caught) {
        if (!signal?.aborted) {
          setError(caught instanceof Error ? caught.message : 'Unable to load service status.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [fetcher],
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return {
    status,
    error,
    loading,
    reload: () => void load(),
  };
}
