import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { UpcomingReminderItem, ReminderSettings } from '../api/reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const CHANNEL_ID = 'watering-reminders';

export async function ensureNotificationSetup(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Watering reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

function parsePreferredTime(preferredTime: string): { hour: number; minute: number } {
  const [hour, minute] = preferredTime.split(':').map(Number);
  return { hour, minute };
}

export async function scheduleReminderNotifications(
  reminders: UpcomingReminderItem[],
  settings: ReminderSettings
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const granted = await ensureNotificationSetup();
  if (!granted) return;

  const { hour, minute } = parsePreferredTime(settings.preferred_time);
  const enabled = reminders.filter((r) => r.notifications_enabled);

  for (const reminder of enabled) {
    const fireDate = new Date(reminder.reminder_date);
    fireDate.setHours(hour, minute, 0, 0);
    if (fireDate.getTime() <= Date.now()) continue;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Time to water 🌱',
        body: `${reminder.plant_name} needs watering today.`,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireDate,
        channelId: CHANNEL_ID,
      },
    });
  }
}
