import { useCallback, useEffect, useState } from 'react';
import { getReminderSettings, updateReminderSettings, ReminderSettings } from '../api/reminders';

type Status = 'loading' | 'error' | 'ready';

export function useReminderSettings() {
  const [status, setStatus] = useState<Status>('loading');
  const [settings, setSettings] = useState<ReminderSettings | null>(null);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await getReminderSettings();
      setSettings(data);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = useCallback(async (input: Partial<ReminderSettings>) => {
    const updated = await updateReminderSettings(input);
    setSettings(updated);
    return updated;
  }, []);

  return { status, settings, reload: load, update };
}
