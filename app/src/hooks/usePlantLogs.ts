import { useCallback, useEffect, useState } from 'react';
import { listLogs, updateLog, deleteLog, WateringLog } from '../api/plants';

type Status = 'loading' | 'error' | 'ready';

function sortDesc(logs: WateringLog[]): WateringLog[] {
  return [...logs].sort((a, b) => new Date(b.watered_at).getTime() - new Date(a.watered_at).getTime());
}

export function usePlantLogs(plantId: number) {
  const [status, setStatus] = useState<Status>('loading');
  const [logs, setLogs] = useState<WateringLog[]>([]);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await listLogs(plantId);
      setLogs(sortDesc(data));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [plantId]);

  useEffect(() => {
    load();
  }, [load]);

  const edit = useCallback(
    async (logId: number, watered_at: string) => {
      const updated = await updateLog(plantId, logId, watered_at);
      setLogs((prev) => sortDesc(prev.map((l) => (l.id === logId ? updated : l))));
    },
    [plantId]
  );

  const remove = useCallback(async (logId: number) => {
    await deleteLog(plantId, logId);
    setLogs((prev) => prev.filter((l) => l.id !== logId));
  }, [plantId]);

  return { status, logs, reload: load, edit, remove };
}
