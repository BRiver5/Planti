import { apiClient } from './client';

export type Device = {
  id: string;
  created_at: string;
};

export async function registerDevice(): Promise<Device> {
  const { data } = await apiClient.post<Device>('/devices');
  return data;
}
