import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { InsightsStackParamList } from '../../navigation/types';
import { useInsights } from '../../hooks/useInsights';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Skeleton } from '../../components/ui/Skeleton';
import { FadeInView } from '../../components/animated/FadeInView';
import { AnimatedRing } from '../../components/animated/AnimatedRing';
import { DonutChart } from '../../components/charts/DonutChart';
import { BarChart } from '../../components/charts/BarChart';
import { LineChart } from '../../components/charts/LineChart';
import { colors, spacing, typography } from '../../theme';

function formatWeekLabel(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function InsightsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<InsightsStackParamList>>();
  const { status, insights, reload } = useInsights();

  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload])
  );

  if (status === 'error') {
    return (
      <EmptyState
        title="Couldn't load insights"
        message="Check your connection and try again."
        ctaLabel="Retry"
        onPressCta={reload}
      />
    );
  }

  if (status === 'loading' || !insights) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        <Text style={typography.h1}>Insights</Text>
        <Skeleton height={100} />
        <Skeleton height={160} />
        <Skeleton height={140} />
        <Skeleton height={140} />
      </ScrollView>
    );
  }

  const totalPlants =
    insights.status_distribution.healthy + insights.status_distribution.needs_soon + insights.status_distribution.overdue;

  if (totalPlants === 0) {
    return (
      <View style={styles.container}>
        <Text style={[typography.h1, styles.header]}>Insights</Text>
        <EmptyState
          title="No insights yet"
          message="Add plants and log waterings to see your care trends here."
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={typography.h1}>Insights</Text>

      <FadeInView delay={0}>
        <Card style={styles.streakCard}>
          <AnimatedRing
            size={100}
            strokeWidth={10}
            progress={Math.min(insights.app_streak / 14, 1)}
            color={insights.app_streak > 0 ? colors.healthy : colors.textSecondary}
          >
            <Text style={styles.streakValue}>{insights.app_streak}</Text>
          </AnimatedRing>
          <View style={styles.streakText}>
            <Text style={typography.h3}>Watering streak</Text>
            <Text style={typography.caption}>
              {insights.app_streak > 0
                ? `${insights.app_streak} day${insights.app_streak === 1 ? '' : 's'} in a row`
                : 'Water a plant today to start a streak'}
            </Text>
          </View>
        </Card>
      </FadeInView>

      <FadeInView delay={80}>
        <Card style={styles.chartCard}>
          <Text style={typography.h3}>Plant status</Text>
          <View style={styles.donutRow}>
            <DonutChart
              size={120}
              strokeWidth={16}
              segments={[
                { value: insights.status_distribution.healthy, color: colors.healthy },
                { value: insights.status_distribution.needs_soon, color: colors.dueSoon },
                { value: insights.status_distribution.overdue, color: colors.overdue },
              ]}
            >
              <Text style={styles.donutTotal}>{totalPlants}</Text>
              <Text style={typography.caption}>plants</Text>
            </DonutChart>
            <View style={styles.legend}>
              <LegendRow color={colors.healthy} label="Healthy" value={insights.status_distribution.healthy} />
              <LegendRow color={colors.dueSoon} label="Due soon" value={insights.status_distribution.needs_soon} />
              <LegendRow color={colors.overdue} label="Overdue" value={insights.status_distribution.overdue} />
            </View>
          </View>
        </Card>
      </FadeInView>

      <FadeInView delay={160}>
        <Card style={styles.chartCard}>
          <Text style={typography.h3}>Waterings per plant</Text>
          <Text style={[typography.caption, styles.chartSubtitle]}>Last 30 days</Text>
          <BarChart data={insights.per_plant_totals_30d.map((p) => ({ label: p.plant_name, value: p.count }))} />
        </Card>
      </FadeInView>

      <FadeInView delay={240}>
        <Card style={styles.chartCard}>
          <Text style={typography.h3}>App-wide waterings</Text>
          <Text style={[typography.caption, styles.chartSubtitle]}>Last 12 weeks</Text>
          <LineChart
            data={insights.weekly_totals_12w.map((w) => ({ label: formatWeekLabel(w.week_start), value: w.count }))}
            emptyMessage="No waterings logged yet"
          />
        </Card>
      </FadeInView>

      <FadeInView delay={320}>
        <View style={styles.calloutRow}>
          {insights.best_plant && (
            <Pressable
              style={styles.calloutWrap}
              onPress={() => navigation.navigate('PlantDetail', { plantId: insights.best_plant!.plant_id })}
            >
              <Card style={styles.calloutCard}>
                <Text style={typography.label}>BEST CARED FOR</Text>
                <Text style={typography.bodyStrong} numberOfLines={1}>
                  {insights.best_plant.plant_name}
                </Text>
                <Text style={[typography.caption, { color: colors.healthy }]}>
                  {insights.best_plant.current_streak}d streak
                </Text>
              </Card>
            </Pressable>
          )}
          {insights.worst_plant && (
            <Pressable
              style={styles.calloutWrap}
              onPress={() => navigation.navigate('PlantDetail', { plantId: insights.worst_plant!.plant_id })}
            >
              <Card style={styles.calloutCard}>
                <Text style={typography.label}>NEEDS ATTENTION</Text>
                <Text style={typography.bodyStrong} numberOfLines={1}>
                  {insights.worst_plant.plant_name}
                </Text>
                <Text style={[typography.caption, { color: colors.overdue }]}>
                  {insights.worst_plant.days_until_next < 0
                    ? `Overdue ${Math.abs(insights.worst_plant.days_until_next)}d`
                    : 'On track'}
                </Text>
              </Card>
            </Pressable>
          )}
        </View>
      </FadeInView>
    </ScrollView>
  );
}

function LegendRow({ color, label, value }: { color: string; label: string; value: number }) {
  return (
    <View style={styles.legendRow}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={typography.caption}>
        {label} ({value})
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.md,
    paddingBottom: spacing.xxl * 2,
  },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  streakValue: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  streakText: {
    flex: 1,
  },
  chartCard: {
    gap: spacing.xs,
  },
  chartSubtitle: {
    marginBottom: spacing.xs,
  },
  donutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  legend: {
    gap: spacing.sm,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  donutTotal: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  calloutRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  calloutWrap: {
    flex: 1,
  },
  calloutCard: {
    gap: 2,
  },
});
