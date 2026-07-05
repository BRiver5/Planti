import { useCallback, useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import type { HomeStackParamList } from '../../navigation/types';
import { usePlants } from '../../hooks/usePlants';
import { useWaterPlant } from '../../hooks/useWaterPlant';
import { PlantCard } from '../../components/plant/PlantCard';
import { PlantCardSkeleton } from '../../components/plant/PlantCardSkeleton';
import { StaggerItem } from '../../components/animated/StaggerList';
import { EmptyState } from '../../components/ui/EmptyState';
import { StatPill } from '../../components/ui/StatPill';
import { PlusIcon } from '../../components/ui/icons';
import { cardShadow, colors, spacing, typography } from '../../theme';

function isToday(isoDate: string | null): boolean {
  if (!isoDate) return false;
  const d = new Date(isoDate);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

export function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<HomeStackParamList>>();
  const { status, plants, refreshing, refresh, updatePlantInList } = usePlants();
  const { water } = useWaterPlant();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const stats = useMemo(() => {
    const total = plants.length;
    const wateredToday = plants.filter((p) => isToday(p.last_watered_at)).length;
    const overdue = plants.filter((p) => p.status === 'overdue').length;
    return { total, wateredToday, overdue };
  }, [plants]);

  const handleWater = async (plantId: number) => {
    const updated = await water(plantId);
    updatePlantInList(updated);
  };

  const fabScale = useSharedValue(1);
  const handleFabPressIn = () => {
    fabScale.value = withTiming(0.92, { duration: 100 });
  };
  const handleFabPressOut = () => {
    fabScale.value = withSpring(1, { damping: 10, stiffness: 200 });
  };
  const fabAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={typography.h1}>My Plants</Text>
      </View>

      {status === 'ready' && plants.length > 0 && (
        <View style={styles.statsRow}>
          <StatPill label="Plants" value={stats.total} />
          <StatPill label="Watered today" value={stats.wateredToday} />
          <StatPill label="Overdue" value={stats.overdue} tone={stats.overdue > 0 ? 'danger' : 'default'} />
        </View>
      )}

      {status === 'loading' && (
        <View style={styles.list}>
          <PlantCardSkeleton />
          <PlantCardSkeleton />
          <PlantCardSkeleton />
        </View>
      )}

      {status === 'error' && (
        <EmptyState
          title="Couldn't load your plants"
          message="Check your connection and pull down to try again."
          ctaLabel="Retry"
          onPressCta={refresh}
        />
      )}

      {status === 'ready' && plants.length === 0 && (
        <EmptyState
          title="Add your first plant"
          message="Track watering schedules and keep your plants happy."
          ctaLabel="Add a plant"
          onPressCta={() => navigation.navigate('AddEditPlant', undefined)}
        />
      )}

      {status === 'ready' && plants.length > 0 && (
        <FlatList
          data={plants}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.gradientEnd} />}
          renderItem={({ item, index }) => (
            <StaggerItem index={index}>
              <PlantCard
                plant={item}
                onPress={() => navigation.navigate('PlantDetail', { plantId: item.id })}
                onWater={() => handleWater(item.id)}
              />
            </StaggerItem>
          )}
        />
      )}

      <Pressable
        onPressIn={handleFabPressIn}
        onPressOut={handleFabPressOut}
        onPress={() => navigation.navigate('AddEditPlant', undefined)}
        style={styles.fabWrap}
      >
        <Animated.View style={[styles.fab, fabAnimatedStyle]}>
          <PlusIcon color={colors.white} size={28} />
        </Animated.View>
      </Pressable>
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
    paddingBottom: spacing.md,
  },
  fabWrap: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.gradientEnd,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl * 2 + 64,
  },
});
