import { useCallback, useEffect, useState } from 'react';
import { getUpcomingReminders, UpcomingReminderItem } from '../api/reminders';

type Status = 'loading' | 'error' | 'ready';

export function useReminders() {
  const [status, setStatus] = useState<Status>('loading');
  const [reminders, setReminders] = useState<UpcomingReminderItem[]>([]);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getUpcomingReminders();
      setReminders(data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { status, reminders, reload: load };
}
