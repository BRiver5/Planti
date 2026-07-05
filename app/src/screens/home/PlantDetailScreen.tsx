import { useMemo, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import type { HomeStackParamList } from '../../navigation/types';
import { usePlant } from '../../hooks/usePlant';
import { usePlantLogs } from '../../hooks/usePlantLogs';
import { useWaterPlant } from '../../hooks/useWaterPlant';
import { deletePlant } from '../../api/plants';
import { buildHeatmapWeeks, buildGapSeries, buildMonthlyTotals } from '../../utils/dateMath';
import { AnimatedRing } from '../../components/animated/AnimatedRing';
import { WaterButton } from '../../components/animated/WaterButton';
import { FadeInView } from '../../components/animated/FadeInView';
import { StaggerItem } from '../../components/animated/StaggerList';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatPill } from '../../components/ui/StatPill';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { BackIcon, EditIcon, TrashIcon } from '../../components/ui/icons';
import { HeatmapCalendar } from '../../components/charts/HeatmapCalendar';
import { LineChart } from '../../components/charts/LineChart';
import { BarChart } from '../../components/charts/BarChart';
import { colorForStatus, colors, spacing, typography } from '../../theme';

function formatLogTimestamp(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} · ${d.toLocaleTimeString(
    undefined,
    { hour: 'numeric', minute: '2-digit' }
  )}`;
}

export function PlantDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const route = useRoute<RouteProp<HomeStackParamList, 'PlantDetail'>>();
  const { plantId } = route.params;

  const { status, plant, setPlant } = usePlant(plantId);
  const { status: logsStatus, logs, edit, remove } = usePlantLogs(plantId);
  const { water } = useWaterPlant();
  const [editingLogId, setEditingLogId] = useState<number | null>(null);

  const heatmapWeeks = useMemo(() => buildHeatmapWeeks(logs), [logs]);
  const gapSeries = useMemo(() => buildGapSeries(logs), [logs]);
  const monthlyTotals = useMemo(() => buildMonthlyTotals(logs), [logs]);

  const handleWater = async () => {
    const updated = await water(plantId);
    setPlant(updated);
  };

  const handleDelete = () => {
    Alert.alert('Delete plant?', 'This will remove the plant and its watering history.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deletePlant(plantId);
          navigation.navigate('Home');
        },
      },
    ]);
  };

  const handleDeleteLog = (logId: number) => {
    Alert.alert('Delete this entry?', 'This watering record will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove(logId) },
    ]);
  };

  if (status === 'error') {
    return (
      <EmptyState title="Couldn't load this plant" message="Check your connection and go back to try again." />
    );
  }

  if (status === 'loading' || !plant) {
    return (
      <View style={styles.container}>
        <View style={[styles.header, styles.photoFallback]} />
        <View style={styles.content}>
          <View style={styles.ringSection}>
            <Skeleton width={140} height={140} radius={70} />
          </View>
          <View style={styles.statsRow}>
            <Skeleton height={64} style={styles.flexOne} />
            <Skeleton height={64} style={styles.flexOne} />
            <Skeleton height={64} style={styles.flexOne} />
          </View>
          <Skeleton height={140} />
          <Skeleton height={140} />
        </View>
      </View>
    );
  }

  const statusColor = colorForStatus(plant.status === 'needs_soon' ? 'dueSoon' : plant.status);
  const fraction = plant.watering_interval_days > 0 ? plant.days_until_next / plant.watering_interval_days : 0;
  const ringText =
    plant.status === 'overdue'
      ? `Overdue by ${Math.abs(plant.days_until_next)}d`
      : `Water in ${Math.max(plant.days_until_next, 0)}d`;

  const editingLog = logs.find((l) => l.id === editingLogId);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        {plant.photo_url ? (
          <Image source={{ uri: plant.photo_url }} style={styles.photo} />
        ) : (
          <View style={[styles.photo, styles.photoFallback]} />
        )}
        <LinearGradient colors={['transparent', 'rgba(15,92,86,0.85)']} style={styles.gradient} />
        <Pressable style={styles.backButton} onPress={() => navigation.goBack()}>
          <BackIcon color={colors.white} size={20} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={styles.plantName}>{plant.name}</Text>
          <Text style={styles.plantMeta}>
            {plant.species?.name ?? 'Unknown species'}
            {plant.location ? ` · ${plant.location}` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.ringSection}>
          <AnimatedRing size={140} strokeWidth={12} progress={fraction} color={statusColor}>
            <Text style={styles.ringDays}>{ringText}</Text>
          </AnimatedRing>
          <View style={styles.waterButtonWrap}>
            <WaterButton onPress={handleWater} />
          </View>
        </View>

        <View style={styles.statsRow}>
          <StatPill label="Streak" value={plant.current_streak} />
          <StatPill label="Total waterings" value={plant.total_waterings} />
          <StatPill
            label="Avg days"
            value={plant.avg_days_between_waterings !== null ? plant.avg_days_between_waterings.toFixed(1) : '—'}
          />
        </View>

        <FadeInView delay={0}>
          <Card style={styles.chartCard}>
            <Text style={typography.h3}>Watering history</Text>
            <Text style={[typography.caption, styles.chartSubtitle]}>Last 12 weeks</Text>
            <HeatmapCalendar weeks={heatmapWeeks} />
          </Card>
        </FadeInView>

        <FadeInView delay={80}>
          <Card style={styles.chartCard}>
            <Text style={typography.h3}>Days between waterings</Text>
            <LineChart data={gapSeries.map((g) => ({ label: '', value: g.gapDays }))} />
          </Card>
        </FadeInView>

        <FadeInView delay={160}>
          <Card style={styles.chartCard}>
            <Text style={typography.h3}>Waterings per month</Text>
            <BarChart data={monthlyTotals.map((m) => ({ label: m.label, value: m.count }))} />
          </Card>
        </FadeInView>

        <Text style={[typography.h3, styles.historyTitle]}>History</Text>
        {logsStatus === 'ready' && logs.length === 0 && (
          <Text style={typography.caption}>No waterings logged yet.</Text>
        )}
        {logs.map((log, index) => (
          <StaggerItem key={log.id} index={index} staggerMs={25}>
            <View style={styles.logRow}>
              <Text style={typography.body}>{formatLogTimestamp(log.watered_at)}</Text>
              <View style={styles.logActions}>
                <Pressable style={styles.logAction} onPress={() => setEditingLogId(log.id)}>
                  <EditIcon color={colors.textSecondary} size={18} />
                </Pressable>
                <Pressable style={styles.logAction} onPress={() => handleDeleteLog(log.id)}>
                  <TrashIcon color={colors.overdue} size={18} />
                </Pressable>
              </View>
            </View>
          </StaggerItem>
        ))}

        <View style={styles.plantActions}>
          <Button
            label="Edit Plant"
            variant="secondary"
            fullWidth
            onPress={() => navigation.navigate('AddEditPlant', { plantId: plant.id })}
          />
          <Button label="Delete Plant" variant="danger" fullWidth onPress={handleDelete} />
        </View>
      </View>

      {editingLog && (
        <DateTimePicker
          value={new Date(editingLog.watered_at)}
          mode="date"
          onChange={(event, selectedDate) => {
            const logId = editingLogId;
            setEditingLogId(null);
            if (event.type === 'set' && selectedDate && logId !== null) {
              const original = new Date(editingLog.watered_at);
              const merged = new Date(selectedDate);
              merged.setHours(original.getHours(), original.getMinutes(), original.getSeconds());
              edit(logId, merged.toISOString());
            }
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    height: 260,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoFallback: {
    backgroundColor: colors.mint,
  },
  flexOne: {
    flex: 1,
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '60%',
  },
  backButton: {
    position: 'absolute',
    top: spacing.xxl,
    left: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    position: 'absolute',
    left: spacing.xl,
    bottom: spacing.lg,
    right: spacing.xl,
  },
  plantName: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.white,
  },
  plantMeta: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.9,
    marginTop: 2,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  ringSection: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  ringDays: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    paddingHorizontal: spacing.sm,
  },
  waterButtonWrap: {
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  chartCard: {
    gap: spacing.xs,
  },
  chartSubtitle: {
    marginBottom: spacing.xs,
  },
  historyTitle: {
    marginTop: spacing.sm,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  logActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  logAction: {
    padding: spacing.xs,
  },
  plantActions: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
});
