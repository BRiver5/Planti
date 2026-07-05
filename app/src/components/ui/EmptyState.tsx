import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../theme';
import { LeafIcon } from './icons';

type Props = {
  title: string;
  message: string;
  ctaLabel?: string;
  onPressCta?: () => void;
};

export function EmptyState({ title, message, ctaLabel, onPressCta }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <LeafIcon color={colors.gradientEnd} size={36} />
      </View>
      <Text style={typography.h3}>{title}</Text>
      <Text style={[typography.caption, styles.message]}>{message}</Text>
      {ctaLabel && onPressCta ? (
        <Pressable style={styles.cta} onPress={onPressCta}>
          <Text style={styles.ctaLabel}>{ctaLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl * 2,
    paddingHorizontal: spacing.xl,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  message: {
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  cta: {
    backgroundColor: colors.gradientEnd,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: radii.pill,
  },
  ctaLabel: {
    color: colors.white,
    fontWeight: '700',
  },
});
