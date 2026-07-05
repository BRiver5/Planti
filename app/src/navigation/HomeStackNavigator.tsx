import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeStackParamList } from './types';
import { HomeScreen } from '../screens/home/HomeScreen';
import { AddEditPlantScreen } from '../screens/home/AddEditPlantScreen';
import { PlantDetailScreen } from '../screens/home/PlantDetailScreen';
import { SpeciesLibraryScreen } from '../screens/species/SpeciesLibraryScreen';
import { SpeciesDetailSheet } from '../screens/species/SpeciesDetailSheet';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="AddEditPlant" component={AddEditPlantScreen} />
      <Stack.Screen name="PlantDetail" component={PlantDetailScreen} />
      <Stack.Screen name="SpeciesLibrary" component={SpeciesLibraryScreen} />
      <Stack.Screen
        name="SpeciesDetail"
        component={SpeciesDetailSheet}
        options={{ presentation: 'modal' }}
      />
    </Stack.Navigator>
  );
}
