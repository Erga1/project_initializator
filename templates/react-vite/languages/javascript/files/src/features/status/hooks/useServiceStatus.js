import { useCallback, useEffect, useState } from 'react';
import { getServiceStatus } from '../api/statusApi';

export function useServiceStatus(fetcher = getServiceStatus) {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    async (signal) => {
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
