import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors, typography } from '../theme';
import { AlertsStackParamList } from '../types/navigation';
import { AlertsScreen } from '../features/inventory/screens/AlertsScreen';
import { ItemDetailScreen } from '../features/inventory/screens/ItemDetailScreen';
import { ItemFormScreen } from '../features/inventory/screens/ItemFormScreen';
import { LogUsageScreen } from '../features/inventory/screens/LogUsageScreen';
import { ReceiveStockScreen } from '../features/inventory/screens/ReceiveStockScreen';

const Stack = createNativeStackNavigator<AlertsStackParamList>();

const screenOptions = {
  headerShadowVisible: false,
  headerTintColor: colors.accent,
  headerTitleStyle: { ...typography.heading, color: colors.text },
  headerStyle: { backgroundColor: colors.background },
  contentStyle: { backgroundColor: colors.background },
  animation: 'fade_from_bottom' as const,
  animationDuration: 220,
};

export function AlertsStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="AlertsList" component={AlertsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ItemDetail" component={ItemDetailScreen as never} options={{ title: 'Item' }} />
      <Stack.Screen name="ItemForm" component={ItemFormScreen as never} options={{ title: 'Edit item' }} />
      <Stack.Screen name="ReceiveStock" component={ReceiveStockScreen} options={{ title: 'Receive stock' }} />
      <Stack.Screen name="LogUsage" component={LogUsageScreen} options={{ title: 'Log usage' }} />
    </Stack.Navigator>
  );
}
