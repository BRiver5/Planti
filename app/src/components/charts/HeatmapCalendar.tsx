import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import type { DayCell } from '../../utils/dateMath';

type Props = {
  weeks: DayCell[][];
  cellSize?: number;
  gap?: number;
};

function intensityColor(count: number): string {
  if (count <= 0) return '#E7F0EC';
  if (count === 1) return '#9FD7B8';
  if (count === 2) return '#4CAF7D';
  return '#0F5C56';
}

export function HeatmapCalendar({ weeks, cellSize = 11, gap = 3 }: Props) {
  const width = weeks.length * (cellSize + gap);
  const height = 7 * (cellSize + gap);

  return (
    <View>
      <Svg width={width} height={height}>
        {weeks.map((week, wi) =>
          week.map((day, di) => (
            <Rect
              key={`${wi}-${di}`}
              x={wi * (cellSize + gap)}
              y={di * (cellSize + gap)}
              width={cellSize}
              height={cellSize}
              rx={3}
              fill={intensityColor(day.count)}
            />
          ))
        )}
      </Svg>
    </View>
  );
}
