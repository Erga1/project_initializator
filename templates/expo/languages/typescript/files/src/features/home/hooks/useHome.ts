import { useCallback, useEffect, useState } from 'react';
import { fetchSummary, type HomeSummary } from '../services/homeService';

interface HomeState {
  data: HomeSummary | null;
  loading: boolean;
  error: string | null;
}

export function useHome() {
  const [state, setState] = useState<HomeState>({ data: null, loading: true, error: null });

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await fetchSummary();
      setState({ data, loading: false, error: null });
    } catch (cause) {
      setState((current) => ({
        ...current,
        loading: false,
        error: cause instanceof Error ? cause.message : 'Unable to load home data.',
      }));
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, refetch: load };
}
