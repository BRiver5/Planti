import { ReactNode, useEffect } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

type Props = {
  index: number;
  staggerMs?: number;
  children: ReactNode;
};

// Wraps one list row so it fades/slides in with a per-index delay — used across
// Home's plant list, the Species grid, Reminders, and Plant Detail's history rows
// so every list in the app enters the same way.
export function StaggerItem({ index, staggerMs = 40, children }: Props) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(12);

  useEffect(() => {
    opacity.value = withDelay(index * staggerMs, withTiming(1, { duration: 300 }));
    translateY.value = withDelay(index * staggerMs, withTiming(0, { duration: 300 }));
  }, [index, staggerMs, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}
