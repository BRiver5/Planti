import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useReminders } from '../../hooks/useReminders';
import { useReminderSettings } from '../../hooks/useReminderSettings';
import { updatePlant } from '../../api/plants';
import type { UpcomingReminderItem } from '../../api/reminders';
import { scheduleReminderNotifications } from '../../notifications/scheduler';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { StaggerItem } from '../../components/animated/StaggerList';
import { ReminderSettingsCard } from '../../components/settings/ReminderSettingsCard';
import { colors, spacing, typography } from '../../theme';

function dayLabel(dateStr: string): string {
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  return target.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
}

function groupByDay(reminders: UpcomingReminderItem[]): { label: string; items: UpcomingReminderItem[] }[] {
  const groups = new Map<string, UpcomingReminderItem[]>();
  for (const r of reminders) {
    const key = new Date(r.reminder_date).toDateString();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  return Array.from(groups.values()).map((items) => ({
    label: dayLabel(items[0].reminder_date),
    items,
  }));
}

export function RemindersScreen() {
  const { status, reminders, reload } = useReminders();
  const { status: settingsStatus, settings, update, reload: reloadSettings } = useReminderSettings();
  const [localReminders, setLocalReminders] = useState(reminders);

  useFocusEffect(
    useCallback(() => {
      reload();
      reloadSettings();
    }, [reload, reloadSettings])
  );

  useEffect(() => {
    setLocalReminders(reminders);
  }, [reminders]);

  useEffect(() => {
    if (settingsStatus === 'ready' && settings && status === 'ready') {
      scheduleReminderNotifications(localReminders, settings);
    }
  }, [localReminders, settings, settingsStatus, status]);

  const groups = useMemo(() => groupByDay(localReminders), [localReminders]);

  const togglePlant = async (plantId: number, enabled: boolean) => {
    setLocalReminders((prev) =>
      prev.map((r) => (r.plant_id === plantId ? { ...r, notifications_enabled: enabled } : r))
    );
    try {
      await updatePlant(plantId, { notifications_enabled: enabled });
    } catch {
      setLocalReminders((prev) =>
        prev.map((r) => (r.plant_id === plantId ? { ...r, notifications_enabled: !enabled } : r))
      );
    }
  };

  if (status === 'error') {
    return (
      <EmptyState
        title="Couldn't load reminders"
        message="Check your connection and try again."
        ctaLabel="Retry"
        onPressCta={reload}
      />
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={typography.h1}>Reminders</Text>

      {settings && <ReminderSettingsCard settings={settings} onUpdate={update} />}

      {status === 'loading' && (
        <View style={styles.group}>
          <Skeleton height={56} />
          <Skeleton height={56} />
          <Skeleton height={56} />
        </View>
      )}

      {status === 'ready' && groups.length === 0 && (
        <EmptyState title="No reminders yet" message="Add a plant to start getting watering reminders." />
      )}

      {(() => {
        let flatIndex = 0;
        return groups.map((group) => (
          <View key={group.label} style={styles.group}>
            <Text style={typography.label}>{group.label.toUpperCase()}</Text>
            {group.items.map((item) => {
              const itemIndex = flatIndex++;
              return (
                <StaggerItem key={item.plant_id} index={itemIndex}>
                  <Card style={styles.reminderCard}>
                    <Text style={typography.bodyStrong}>{item.plant_name}</Text>
                    <Switch
                      value={item.notifications_enabled}
                      onValueChange={(v) => togglePlant(item.plant_id, v)}
                      trackColor={{ false: colors.border, true: colors.gradientEnd }}
                    />
                  </Card>
                </StaggerItem>
              );
            })}
          </View>
        ));
      })()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.md,
    paddingBottom: spacing.xxl * 2,
  },
  group: {
    gap: spacing.sm,
  },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
