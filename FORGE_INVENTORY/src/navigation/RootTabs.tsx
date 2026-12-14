import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Bell, ChartNoAxesColumn, Receipt, Settings, UserRound, Warehouse } from 'lucide-react-native';
import { AccountScreen } from '../features/auth/screens/AccountScreen';
import { AnalyticsScreen } from '../features/analytics/screens/AnalyticsScreen';
import { ExpensesScreen } from '../features/expenses/screens/ExpensesScreen';
import { SettingsScreen } from '../features/inventory/screens/SettingsScreen';
import { useRole } from '../hooks/useRole';
import { colors, typography } from '../theme';
import { RootTabParamList } from '../types/navigation';
import { AlertsStack } from './AlertsStack';
import { InventoryStack } from './InventoryStack';

const Tab = createBottomTabNavigator<RootTabParamList>();

function InventoryIcon({ color, size }: { color: string; size: number }) {
  return <Warehouse color={color} size={size} />;
}

function AlertsIcon({ color, size }: { color: string; size: number }) {
  return <Bell color={color} size={size} />;
}

function SettingsIcon({ color, size }: { color: string; size: number }) {
  return <Settings color={color} size={size} />;
}

function ExpensesIcon({ color, size }: { color: string; size: number }) {
  return <Receipt color={color} size={size} />;
}

function AnalyticsIcon({ color, size }: { color: string; size: number }) {
  return <ChartNoAxesColumn color={color} size={size} />;
}

function AccountIcon({ color, size }: { color: string; size: number }) {
  return <UserRound color={color} size={size} />;
}

export function RootTabs() {
  const { isOwner } = useRole();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: {
          ...typography.micro,
        },
      }}
    >
      <Tab.Screen name="Inventory" component={InventoryStack} options={{ tabBarIcon: InventoryIcon }} />
      <Tab.Screen name="Alerts" component={AlertsStack} options={{ tabBarIcon: AlertsIcon }} />
      {isOwner ? (
        <>
          <Tab.Screen name="Expenses" component={ExpensesScreen} options={{ tabBarIcon: ExpensesIcon }} />
          <Tab.Screen name="Analytics" component={AnalyticsScreen} options={{ tabBarIcon: AnalyticsIcon }} />
          <Tab.Screen
            name="Settings"
            component={SettingsScreen}
            options={{
              headerShown: true,
              headerShadowVisible: false,
              headerTitle: 'Settings',
              headerStyle: { backgroundColor: colors.background },
              headerTitleStyle: { ...typography.heading, color: colors.text },
              tabBarIcon: SettingsIcon,
            }}
          />
        </>
      ) : (
        <Tab.Screen name="Account" component={AccountScreen} options={{ tabBarIcon: AccountIcon }} />
      )}
    </Tab.Navigator>
  );
}
