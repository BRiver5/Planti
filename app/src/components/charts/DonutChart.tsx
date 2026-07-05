import { ReactNode, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { typography } from '../../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Segment = { value: number; color: string };

type Props = {
  segments: Segment[];
  size?: number;
  strokeWidth?: number;
  children?: ReactNode;
};

function Segment({
  segment,
  cumulativeBefore,
  circumference,
  total,
  size,
  strokeWidth,
  reveal,
}: {
  segment: Segment;
  cumulativeBefore: number;
  circumference: number;
  total: number;
  size: number;
  strokeWidth: number;
  reveal: SharedValue<number>;
}) {
  const fullLength = (segment.value / total) * circumference;

  const animatedProps = useAnimatedProps(() => {
    const length = fullLength * reveal.value;
    return {
      strokeDasharray: `${length} ${circumference - length}`,
      strokeDashoffset: -cumulativeBefore * reveal.value,
    };
  });

  if (segment.value <= 0) return null;

  return (
    <AnimatedCircle
      cx={size / 2}
      cy={size / 2}
      r={(size - strokeWidth) / 2}
      stroke={segment.color}
      strokeWidth={strokeWidth}
      fill="none"
      rotation={-90}
      origin={`${size / 2}, ${size / 2}`}
      animatedProps={animatedProps}
    />
  );
}

export function DonutChart({ segments, size = 140, strokeWidth = 18, children }: Props) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const reveal = useSharedValue(0);

  useEffect(() => {
    reveal.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [reveal, total]);

  if (total === 0) {
    return (
      <View style={[styles.wrap, { width: size, height: size }]}>
        <Text style={typography.caption}>No data yet</Text>
      </View>
    );
  }

  let cumulative = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {segments.map((seg, i) => {
          const before = cumulative;
          cumulative += (seg.value / total) * circumference;
          return (
            <Segment
              key={i}
              segment={seg}
              cumulativeBefore={before}
              circumference={circumference}
              total={total}
              size={size}
              strokeWidth={strokeWidth}
              reveal={reveal}
            />
          );
        })}
      </Svg>
      <View style={styles.center}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
