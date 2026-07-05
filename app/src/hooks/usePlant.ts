import { useCallback, useEffect, useState } from 'react';
import { getPlant, Plant } from '../api/plants';

type Status = 'loading' | 'error' | 'ready';

export function usePlant(plantId: number) {
  const [status, setStatus] = useState<Status>('loading');
  const [plant, setPlant] = useState<Plant | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getPlant(plantId);
      setPlant(data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [plantId]);

  useEffect(() => {
    load();
  }, [load]);

  return { status, plant, reload: load, setPlant };
}
