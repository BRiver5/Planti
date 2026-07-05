import { useCallback, useEffect, useState } from 'react';
import { getInsights, Insights } from '../api/insights';

type Status = 'loading' | 'error' | 'ready';

export function useInsights() {
  const [status, setStatus] = useState<Status>('loading');
  const [insights, setInsights] = useState<Insights | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getInsights();
      setInsights(data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { status, insights, reload: load };
}
