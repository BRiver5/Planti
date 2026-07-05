import { apiClient } from './client';

export type UpcomingReminderItem = {
  plant_id: number;
  plant_name: string;
  reminder_date: string;
  notifications_enabled: boolean;
};

export type ReminderSettings = {
  preferred_time: string;
  snooze_minutes: number;
};

export async function getUpcomingReminders(): Promise<UpcomingReminderItem[]> {
  const { data } = await apiClient.get<UpcomingReminderItem[]>('/reminders/upcoming');
  return data;
}

export async function getReminderSettings(): Promise<ReminderSettings> {
  const { data } = await apiClient.get<ReminderSettings>('/reminders/settings');
  return data;
}

export async function updateReminderSettings(input: Partial<ReminderSettings>): Promise<ReminderSettings> {
  const { data } = await apiClient.put<ReminderSettings>('/reminders/settings', input);
  return data;
}
