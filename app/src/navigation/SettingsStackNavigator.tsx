import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsStackParamList } from './types';
import { SettingsScreen } from '../screens/settings/SettingsScreen';
import { SpeciesLibraryScreen } from '../screens/species/SpeciesLibraryScreen';
import { SpeciesDetailSheet } from '../screens/species/SpeciesDetailSheet';

const Stack = createNativeStackNavigator<SettingsStackParamList>();

export function SettingsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="SpeciesLibrary" component={SpeciesLibraryScreen} />
      <Stack.Screen
        name="SpeciesDetail"
        component={SpeciesDetailSheet}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
