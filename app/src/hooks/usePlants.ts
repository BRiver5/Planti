import { useCallback, useEffect, useState } from 'react';
import { listPlants, Plant } from '../api/plants';

type Status = 'loading' | 'error' | 'ready';

export function usePlants() {
  const [status, setStatus] = useState<Status>('loading');
  const [plants, setPlants] = useState<Plant[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setStatus('loading');
    try {
      const data = await listPlants();
      setPlants(data);
      setStatus('ready');
    } catch {
      setStatus('error');
    } finally {
      if (isRefresh) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);
  const reload = useCallback(() => load(false), [load]);

  const updatePlantInList = useCallback((updated: Plant) => {
    setPlants((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }, []);

  const removePlantFromList = useCallback((id: number) => {
    setPlants((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return {
    status,
    plants,
    refreshing,
    refresh,
    reload,
    updatePlantInList,
    removePlantFromList,
  };
}
