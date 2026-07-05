import AsyncStorage from '@react-native-async-storage/async-storage';

const UNITS_KEY = 'planti_units';
export type Units = 'metric' | 'imperial';

export async function getUnits(): Promise<Units> {
  const value = await AsyncStorage.getItem(UNITS_KEY);
  return value === 'imperial' ? 'imperial' : 'metric';
}

export async function setUnits(units: Units): Promise<void> {
  await AsyncStorage.setItem(UNITS_KEY, units);
}
