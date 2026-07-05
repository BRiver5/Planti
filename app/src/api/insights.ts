import { apiClient } from './client';

export type StatusDistribution = { healthy: number; needs_soon: number; overdue: number };
export type PlantTotal = { plant_id: number; plant_name: string; count: number };
export type WeeklyTotal = { week_start: string; count: number };
export type PlantSummary = { plant_id: number; plant_name: string; current_streak: number };
export type WorstPlantSummary = PlantSummary & { days_until_next: number };

export type Insights = {
  status_distribution: StatusDistribution;
  per_plant_totals_30d: PlantTotal[];
  weekly_totals_12w: WeeklyTotal[];
  app_streak: number;
  best_plant: PlantSummary | null;
  worst_plant: WorstPlantSummary | null;
};

export async function getInsights(): Promise<Insights> {
  const { data } = await apiClient.get<Insights>('/insights');
  return data;
}
