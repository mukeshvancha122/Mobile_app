import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Bell, Settings, Warehouse } from 'lucide-react-native';
import { colors, typography } from '../theme';
import { RootTabParamList } from '../types/navigation';
import { SettingsScreen } from '../features/inventory/screens/SettingsScreen';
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

export function RootTabs() {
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
    </Tab.Navigator>
  );
}
