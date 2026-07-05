export type HomeStackParamList = {
  Home: undefined;
  AddEditPlant: { plantId?: number; speciesId?: number; speciesName?: string; intervalDays?: number } | undefined;
  PlantDetail: { plantId: number };
  SpeciesLibrary: { selectMode?: boolean } | undefined;
  SpeciesDetail: { speciesId: number; selectMode?: boolean };
};

export type InsightsStackParamList = {
  Insights: undefined;
  PlantDetail: { plantId: number };
};

export type RemindersStackParamList = {
  Reminders: undefined;
};

export type SettingsStackParamList = {
  Settings: undefined;
  SpeciesLibrary: { selectMode?: boolean } | undefined;
  SpeciesDetail: { speciesId: number; selectMode?: boolean };
};

export type MainTabParamList = {
  HomeTab: undefined;
  InsightsTab: undefined;
  RemindersTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};
