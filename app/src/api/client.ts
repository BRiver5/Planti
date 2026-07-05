import axios from 'axios';
import Constants from 'expo-constants';

const baseURL = (Constants.expoConfig?.extra?.apiUrl as string | undefined) ?? 'http://localhost:8000';

export const apiClient = axios.create({ baseURL });

let currentDeviceId: string | null = null;

export function setApiDeviceId(deviceId: string): void {
  currentDeviceId = deviceId;
}

apiClient.interceptors.request.use((config) => {
  if (currentDeviceId) {
    config.headers.set('X-Device-Id', currentDeviceId);
  }
  return config;
});
