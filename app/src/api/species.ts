import { apiClient } from './client';

export type Species = {
  id: number;
  name: string;
  default_interval_days: number;
  difficulty: string;
  light_needs: string;
  icon_key: string;
};

export async function listSpecies(query?: string): Promise<Species[]> {
  const { data } = await apiClient.get<Species[]>('/species', {
    params: query ? { q: query } : undefined,
  });
  return data;
}

export async function getSpecies(id: number): Promise<Species> {
  const { data } = await apiClient.get<Species>(`/species/${id}`);
  return data;
}
