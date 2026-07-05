import { ReactNode } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { cardShadow, colors, radii, spacing } from '../../theme';

type Props = {
  children: ReactNode;
  style?: ViewStyle;
};

export function Card({ children, style }: Props) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    padding: spacing.lg,
    ...cardShadow,
  },
});
