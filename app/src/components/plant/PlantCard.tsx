import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Plant } from '../../api/plants';
import { Card } from '../ui/Card';
import { AnimatedRing } from '../animated/AnimatedRing';
import { WaterButton } from '../animated/WaterButton';
import { colorForStatus, colors, spacing, typography } from '../../theme';

type Props = {
  plant: Plant;
  onPress: () => void;
  onWater: () => Promise<void>;
};

function statusLabel(plant: Plant): string {
  if (plant.status === 'overdue') return `Overdue by ${Math.abs(plant.days_until_next)}d`;
  if (plant.status === 'needs_soon') return plant.days_until_next <= 0 ? 'Water today' : 'Water soon';
  return `Water in ${plant.days_until_next}d`;
}

export function PlantCard({ plant, onPress, onWater }: Props) {
  const statusColor = colorForStatus(plant.status === 'needs_soon' ? 'dueSoon' : plant.status);
  const fraction = plant.watering_interval_days > 0 ? plant.days_until_next / plant.watering_interval_days : 0;

  return (
    <Card style={styles.card}>
      <Pressable onPress={onPress} style={styles.topRow}>
        {plant.photo_url ? (
          <Image source={{ uri: plant.photo_url }} style={styles.photo} />
        ) : (
          <View style={[styles.photo, styles.photoFallback]} />
        )}
        <View style={styles.info}>
          <Text style={typography.h3} numberOfLines={1}>
            {plant.name}
          </Text>
          <Text style={typography.caption} numberOfLines={1}>
            {plant.species?.name ?? 'Unknown species'}
          </Text>
          <Text style={[typography.caption, { color: statusColor, marginTop: 2 }]}>{statusLabel(plant)}</Text>
        </View>
        <AnimatedRing size={52} strokeWidth={5} progress={fraction} color={statusColor}>
          <Text style={styles.ringLabel}>{Math.max(plant.days_until_next, 0)}</Text>
        </AnimatedRing>
      </Pressable>
      <WaterButton onPress={onWater} compact />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  photo: {
    width: 56,
    height: 56,
    borderRadius: 16,
  },
  photoFallback: {
    backgroundColor: colors.mint,
  },
  info: {
    flex: 1,
  },
  ringLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});
