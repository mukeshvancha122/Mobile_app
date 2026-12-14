import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { JoinInviteScreen } from '../features/auth/screens/JoinInviteScreen';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { RegisterOwnerScreen } from '../features/auth/screens/RegisterOwnerScreen';
import { ResetPasswordScreen } from '../features/auth/screens/ResetPasswordScreen';
import { colors, typography } from '../theme';
import { AuthStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShadowVisible: false,
        headerTintColor: colors.accent,
        headerTitleStyle: { ...typography.heading, color: colors.text },
        headerStyle: { backgroundColor: colors.background },
        contentStyle: { backgroundColor: colors.background },
        animation: 'fade_from_bottom',
        animationDuration: 220,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="RegisterOwner" component={RegisterOwnerScreen} options={{ title: 'New business' }} />
      <Stack.Screen name="JoinInvite" component={JoinInviteScreen} options={{ title: 'Join a business' }} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ title: 'Reset password' }} />
    </Stack.Navigator>
  );
}
