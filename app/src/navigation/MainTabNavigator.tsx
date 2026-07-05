import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from './types';
import { HomeStackNavigator } from './HomeStackNavigator';
import { InsightsStackNavigator } from './InsightsStackNavigator';
import { RemindersStackNavigator } from './RemindersStackNavigator';
import { SettingsStackNavigator } from './SettingsStackNavigator';
import { LeafIcon, ChartIcon, BellIcon, GearIcon } from '../components/ui/icons';
import { colors } from '../theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.gradientEnd,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.white },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{
          title: 'My Plants',
          tabBarIcon: ({ color }) => <LeafIcon color={color} />,
        }}
      />
      <Tab.Screen
        name="InsightsTab"
        component={InsightsStackNavigator}
        options={{
          title: 'Insights',
          tabBarIcon: ({ color }) => <ChartIcon color={color} />,
        }}
      />
      <Tab.Screen
        name="RemindersTab"
        component={RemindersStackNavigator}
        options={{
          title: 'Reminders',
          tabBarIcon: ({ color }) => <BellIcon color={color} />,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <GearIcon color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
