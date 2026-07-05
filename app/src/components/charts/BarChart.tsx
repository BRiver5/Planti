import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import Animated, { useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { colors, typography } from '../../theme';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

type Bar = { label: string; value: number };

type Props = {
  data: Bar[];
  height?: number;
  color?: string;
};

const VIEW_WIDTH = 300;
const LABEL_SPACE = 20;

function AnimatedBar({
  index,
  total,
  value,
  max,
  plotHeight,
  color,
}: {
  index: number;
  total: number;
  value: number;
  max: number;
  plotHeight: number;
  color: string;
}) {
  const columnWidth = VIEW_WIDTH / total;
  const barWidth = Math.max(columnWidth - 8, 4);
  const x = index * columnWidth + (columnWidth - barWidth) / 2;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(index * 40, withTiming(max > 0 ? value / max : 0, { duration: 500 }));
  }, [value, max, index, progress]);

  const animatedProps = useAnimatedProps(() => {
    const barHeight = progress.value * plotHeight;
    return { height: barHeight, y: plotHeight - barHeight };
  });

  return <AnimatedRect x={x} width={barWidth} rx={4} fill={color} animatedProps={animatedProps} />;
}

export function BarChart({ data, height = 140, color = colors.gradientEnd }: Props) {
  if (data.every((d) => d.value === 0)) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={typography.caption}>No waterings logged yet</Text>
      </View>
    );
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const plotHeight = height - LABEL_SPACE;

  return (
    <View>
      <Svg width="100%" height={plotHeight} viewBox={`0 0 ${VIEW_WIDTH} ${plotHeight}`}>
        {data.map((d, i) => (
          <AnimatedBar key={i} index={i} total={data.length} value={d.value} max={max} plotHeight={plotHeight} color={color} />
        ))}
      </Svg>
      <View style={styles.labelsRow}>
        {data.map((d, i) => (
          <Text key={i} style={styles.label} numberOfLines={1}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelsRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  label: {
    fontSize: 10,
    color: colors.textSecondary,
    flex: 1,
    textAlign: 'center',
  },
});
