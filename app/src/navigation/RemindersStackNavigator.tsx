import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RemindersStackParamList } from './types';
import { RemindersScreen } from '../screens/reminders/RemindersScreen';

const Stack = createNativeStackNavigator<RemindersStackParamList>();

export function RemindersStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Reminders" component={RemindersScreen} />
    </Stack.Navigator>
  );
}
