import { apiClient } from './client';

export async function exportData(): Promise<Record<string, unknown>> {
  const { data } = await apiClient.get('/export');
  return data;
}

export async function deleteDeviceData(): Promise<void> {
  await apiClient.delete('/device');
}
