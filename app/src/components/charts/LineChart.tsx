import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, typography } from '../../theme';

type Point = { label: string; value: number };

type Props = {
  data: Point[];
  height?: number;
  color?: string;
  emptyMessage?: string;
};

const VIEW_WIDTH = 300;

export function LineChart({ data, height = 140, color = colors.gradientEnd, emptyMessage = 'Not enough data yet' }: Props) {
  if (data.length === 0) {
    return (
      <View style={[styles.empty, { height }]}>
        <Text style={typography.caption}>{emptyMessage}</Text>
      </View>
    );
  }

  const values = data.map((d) => d.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const padding = 12;
  const plotHeight = height - padding * 2;
  const stepX = data.length > 1 ? VIEW_WIDTH / (data.length - 1) : 0;

  const points = data.map((d, i) => ({
    x: data.length > 1 ? i * stepX : VIEW_WIDTH / 2,
    y: padding + plotHeight - ((d.value - min) / range) * plotHeight,
  }));

  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

  return (
    <Svg width="100%" height={height} viewBox={`0 0 ${VIEW_WIDTH} ${height}`}>
      <Path d={path} stroke={color} strokeWidth={2.5} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {points.map((p, i) => (
        <Circle key={i} cx={p.x} cy={p.y} r={3} fill={color} />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
