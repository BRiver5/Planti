import { StyleSheet, View } from 'react-native';
import { Card } from '../ui/Card';
import { Skeleton } from '../ui/Skeleton';
import { spacing } from '../../theme';

export function PlantCardSkeleton() {
  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <Skeleton width={56} height={56} radius={16} />
        <View style={styles.info}>
          <Skeleton width="60%" height={16} />
          <Skeleton width="40%" height={12} style={styles.gap} />
        </View>
        <Skeleton width={52} height={52} radius={26} />
      </View>
      <Skeleton height={36} radius={999} />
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
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  gap: {
    marginTop: spacing.xs,
  },
});
