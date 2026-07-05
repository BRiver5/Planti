import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '../../theme';

type Props = {
  label: string;
  value: number | string;
  tone?: 'default' | 'warning' | 'danger';
};

export function StatPill({ label, value, tone = 'default' }: Props) {
  const toneColor = tone === 'danger' ? colors.overdue : tone === 'warning' ? colors.dueSoon : colors.gradientEnd;
  return (
    <View style={styles.pill}>
      <Text style={[styles.value, { color: toneColor }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flex: 1,
    backgroundColor: colors.mint,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
  },
  label: {
    ...typography.caption,
    marginTop: 2,
  },
});
