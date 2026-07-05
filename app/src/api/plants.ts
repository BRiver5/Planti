import { apiClient } from './client';
import type { Species } from './species';

export type PlantStatus = 'healthy' | 'needs_soon' | 'overdue';

export type Plant = {
  id: number;
  device_id: string;
  name: string;
  species_id: number | null;
  species: Species | null;
  photo_url: string | null;
  location: string | null;
  notes: string | null;
  watering_interval_days: number;
  notifications_enabled: boolean;
  created_at: string;
  next_watering_date: string;
  days_until_next: number;
  status: PlantStatus;
  current_streak: number;
  total_waterings: number;
  avg_days_between_waterings: number | null;
  last_watered_at: string | null;
};

export type PlantInput = {
  name: string;
  species_id?: number | null;
  photo_url?: string | null;
  location?: string | null;
  notes?: string | null;
  watering_interval_days: number;
  notifications_enabled?: boolean;
};

export type WateringLog = {
  id: number;
  plant_id: number;
  watered_at: string;
  created_at: string;
};

export async function listPlants(): Promise<Plant[]> {
  const { data } = await apiClient.get<Plant[]>('/plants');
  return data;
}

export async function getPlant(id: number): Promise<Plant> {
  const { data } = await apiClient.get<Plant>(`/plants/${id}`);
  return data;
}

export async function createPlant(input: PlantInput): Promise<Plant> {
  const { data } = await apiClient.post<Plant>('/plants', input);
  return data;
}

export async function updatePlant(id: number, input: Partial<PlantInput>): Promise<Plant> {
  const { data } = await apiClient.patch<Plant>(`/plants/${id}`, input);
  return data;
}

export async function deletePlant(id: number): Promise<void> {
  await apiClient.delete(`/plants/${id}`);
}

export async function waterPlant(id: number): Promise<Plant> {
  const { data } = await apiClient.post<Plant>(`/plants/${id}/water`);
  return data;
}

export async function listLogs(plantId: number): Promise<WateringLog[]> {
  const { data } = await apiClient.get<WateringLog[]>(`/plants/${plantId}/logs`);
  return data;
}

export async function updateLog(plantId: number, logId: number, watered_at: string): Promise<WateringLog> {
  const { data } = await apiClient.patch<WateringLog>(`/plants/${plantId}/logs/${logId}`, { watered_at });
  return data;
}

export async function deleteLog(plantId: number, logId: number): Promise<void> {
  await apiClient.delete(`/plants/${plantId}/logs/${logId}`);
}
