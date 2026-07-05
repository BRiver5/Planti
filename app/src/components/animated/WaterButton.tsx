import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { colors, radii, spacing } from '../../theme';
import { WaterDropIcon } from '../ui/icons';

type Props = {
  onPress: () => Promise<void> | void;
  disabled?: boolean;
  label?: string;
  compact?: boolean;
};

export function WaterButton({ onPress, disabled, label = 'Water now', compact }: Props) {
  const scale = useSharedValue(1);
  const rippleOpacity = useSharedValue(0);
  const rippleScale = useSharedValue(0.6);
  const [isBusy, setIsBusy] = useState(false);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const rippleStyle = useAnimatedStyle(() => ({
    opacity: rippleOpacity.value,
    transform: [{ scale: rippleScale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withTiming(0.94, { duration: 100 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 10, stiffness: 200 });
  };

  const handlePress = async () => {
    if (disabled || isBusy) return;
    rippleOpacity.value = 0.35;
    rippleScale.value = 0.6;
    rippleOpacity.value = withTiming(0, { duration: 500 });
    rippleScale.value = withTiming(1.6, { duration: 500, easing: Easing.out(Easing.quad) });
    setIsBusy(true);
    try {
      await onPress();
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      disabled={disabled || isBusy}
    >
      <Animated.View style={[styles.button, compact && styles.compact, animatedStyle, disabled && styles.disabled]}>
        <Animated.View style={[styles.ripple, rippleStyle]} />
        <View style={styles.iconSlot}>
          {isBusy ? <ActivityIndicator color={colors.white} size="small" /> : <WaterDropIcon color={colors.white} size={16} />}
        </View>
        <Text style={styles.label}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.gradientEnd,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  compact: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  disabled: {
    opacity: 0.5,
  },
  ripple: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: radii.pill,
    backgroundColor: colors.white,
  },
  iconSlot: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
});
