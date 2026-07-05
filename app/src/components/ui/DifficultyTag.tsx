import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing } from '../../theme';

const TONE: Record<string, string> = {
  easy: colors.healthy,
  medium: colors.dueSoon,
  hard: colors.overdue,
};

export function DifficultyTag({ difficulty }: { difficulty: string }) {
  const tone = TONE[difficulty] ?? colors.gradientEnd;
  return (
    <View style={[styles.tag, { backgroundColor: `${tone}22` }]}>
      <Text style={[styles.label, { color: tone }]}>{difficulty}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
});
