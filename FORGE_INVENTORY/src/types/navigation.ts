import { NavigatorScreenParams } from '@react-navigation/native';

export type InventoryStackParamList = {
  InventoryList: undefined;
  ItemDetail: { itemId: string };
  ItemForm: { itemId?: string };
  ReceiveStock: { itemId: string };
  LogUsage: { itemId: string };
  ExcelImport: undefined;
};

export type AlertsStackParamList = {
  AlertsList: undefined;
  ItemDetail: { itemId: string };
  ReceiveStock: { itemId: string };
  LogUsage: { itemId: string };
  ItemForm: { itemId?: string };
};

export type AuthStackParamList = {
  Login: undefined;
  RegisterOwner: undefined;
  JoinInvite: undefined;
  ResetPassword: undefined;
};

export type RootTabParamList = {
  Inventory: NavigatorScreenParams<InventoryStackParamList>;
  Alerts: NavigatorScreenParams<AlertsStackParamList>;
  Expenses: undefined;
  Analytics: undefined;
  Settings: undefined;
  Account: undefined;
};
