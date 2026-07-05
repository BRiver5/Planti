import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { ReminderSettings } from '../../api/reminders';
import { Card } from '../ui/Card';
import { colors, spacing, typography } from '../../theme';

function formatTime(hhmmss: string): string {
  const [h, m] = hhmmss.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

type Props = {
  settings: ReminderSettings;
  onUpdate: (input: Partial<ReminderSettings>) => void;
};

export function ReminderSettingsCard({ settings, onUpdate }: Props) {
  const [showTimePicker, setShowTimePicker] = useState(false);

  const adjustSnooze = (delta: number) => {
    onUpdate({ snooze_minutes: Math.max(5, settings.snooze_minutes + delta) });
  };

  return (
    <Card style={styles.card}>
      <Pressable style={styles.row} onPress={() => setShowTimePicker(true)}>
        <Text style={typography.bodyStrong}>Reminder time</Text>
        <Text style={[typography.body, { color: colors.gradientEnd }]}>{formatTime(settings.preferred_time)}</Text>
      </Pressable>
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={typography.bodyStrong}>Snooze duration</Text>
        <View style={styles.stepper}>
          <Pressable style={styles.stepperButton} onPress={() => adjustSnooze(-15)}>
            <Text style={styles.stepperLabel}>−</Text>
          </Pressable>
          <Text style={styles.stepperValue}>{settings.snooze_minutes}m</Text>
          <Pressable style={styles.stepperButton} onPress={() => adjustSnooze(15)}>
            <Text style={styles.stepperLabel}>+</Text>
          </Pressable>
        </View>
      </View>

      {showTimePicker && (
        <DateTimePicker
          value={(() => {
            const [h, m] = settings.preferred_time.split(':').map(Number);
            const d = new Date();
            d.setHours(h, m, 0, 0);
            return d;
          })()}
          mode="time"
          onChange={(event, selectedDate) => {
            setShowTimePicker(false);
            if (event.type === 'set' && selectedDate) {
              const hh = String(selectedDate.getHours()).padStart(2, '0');
              const mm = String(selectedDate.getMinutes()).padStart(2, '0');
              onUpdate({ preferred_time: `${hh}:${mm}:00` });
            }
          }}
        />
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepperButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  stepperValue: {
    fontSize: 14,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'center',
  },
});
