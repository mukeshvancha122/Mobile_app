import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors, typography } from '../theme';
import { InventoryStackParamList } from '../types/navigation';
import { ExcelImportScreen } from '../features/inventory/screens/ExcelImportScreen';
import { InventoryListScreen } from '../features/inventory/screens/InventoryListScreen';
import { ItemDetailScreen } from '../features/inventory/screens/ItemDetailScreen';
import { ItemFormScreen } from '../features/inventory/screens/ItemFormScreen';
import { LogUsageScreen } from '../features/inventory/screens/LogUsageScreen';
import { ReceiveStockScreen } from '../features/inventory/screens/ReceiveStockScreen';

const Stack = createNativeStackNavigator<InventoryStackParamList>();

const screenOptions = {
  headerShadowVisible: false,
  headerTintColor: colors.accent,
  headerTitleStyle: { ...typography.heading, color: colors.text },
  headerStyle: { backgroundColor: colors.background },
  contentStyle: { backgroundColor: colors.background },
  animation: 'fade_from_bottom' as const,
  animationDuration: 220,
};

function formTitle({ route }: { route: { params?: { itemId?: string } } }) {
  return route.params?.itemId ? 'Edit item' : 'Add item';
}

export function InventoryStack() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="InventoryList" component={InventoryListScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ItemDetail" component={ItemDetailScreen} options={{ title: 'Item' }} />
      <Stack.Screen name="ItemForm" component={ItemFormScreen} options={formTitleOptions} />
      <Stack.Screen name="ReceiveStock" component={ReceiveStockScreen} options={{ title: 'Receive stock' }} />
      <Stack.Screen name="LogUsage" component={LogUsageScreen} options={{ title: 'Log usage' }} />
      <Stack.Screen name="ExcelImport" component={ExcelImportScreen} options={{ title: 'Excel import' }} />
    </Stack.Navigator>
  );
}

function formTitleOptions({ route }: { route: { params: { itemId?: string } } }) {
  return { title: formTitle({ route }) };
}
