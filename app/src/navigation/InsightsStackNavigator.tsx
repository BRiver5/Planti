import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { InsightsStackParamList } from './types';
import { InsightsScreen } from '../screens/insights/InsightsScreen';
import { PlantDetailScreen } from '../screens/home/PlantDetailScreen';

const Stack = createNativeStackNavigator<InsightsStackParamList>();

export function InsightsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Insights" component={InsightsScreen} />
      <Stack.Screen name="PlantDetail" component={PlantDetailScreen} />
    </Stack.Navigator>
  );
}
