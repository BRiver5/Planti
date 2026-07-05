export type DayCell = { date: Date; count: number };
export type GapPoint = { date: Date; gapDays: number };
export type MonthBucket = { label: string; count: number };

const DAY_MS = 86400000;

function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

// 12 weeks (84 days) of daily watering counts, grouped into week columns
// starting on Sunday, ending on today's week — GitHub-heatmap style.
export function buildHeatmapWeeks(logs: { watered_at: string }[]): DayCell[][] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const countsByDate = new Map<string, number>();
  for (const log of logs) {
    const d = new Date(log.watered_at);
    d.setHours(0, 0, 0, 0);
    const key = toDateKey(d);
    countsByDate.set(key, (countsByDate.get(key) ?? 0) + 1);
  }

  const start = new Date(today);
  start.setDate(start.getDate() - 83);
  start.setDate(start.getDate() - start.getDay());

  const totalDays = Math.round((today.getTime() - start.getTime()) / DAY_MS) + 1;
  const flat: DayCell[] = [];
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    flat.push({ date: d, count: countsByDate.get(toDateKey(d)) ?? 0 });
  }

  const weeks: DayCell[][] = [];
  for (let i = 0; i < flat.length; i += 7) {
    weeks.push(flat.slice(i, i + 7));
  }
  return weeks;
}

// Days elapsed between each consecutive pair of waterings, oldest to newest.
export function buildGapSeries(logs: { watered_at: string }[]): GapPoint[] {
  const sorted = [...logs].sort((a, b) => new Date(a.watered_at).getTime() - new Date(b.watered_at).getTime());
  const series: GapPoint[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1].watered_at).getTime();
    const curr = new Date(sorted[i].watered_at).getTime();
    series.push({ date: new Date(curr), gapDays: (curr - prev) / DAY_MS });
  }
  return series;
}

// Watering counts per calendar month for the last N months, oldest to newest.
export function buildMonthlyTotals(logs: { watered_at: string }[], monthsBack = 6): MonthBucket[] {
  const now = new Date();
  const buckets: { key: string; label: string; count: number }[] = [];
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleDateString(undefined, { month: 'short' }),
      count: 0,
    });
  }
  const byKey = new Map(buckets.map((b) => [b.key, b]));
  for (const log of logs) {
    const d = new Date(log.watered_at);
    const bucket = byKey.get(`${d.getFullYear()}-${d.getMonth()}`);
    if (bucket) bucket.count += 1;
  }
  return buckets.map(({ label, count }) => ({ label, count }));
}
