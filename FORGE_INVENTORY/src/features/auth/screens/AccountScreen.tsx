import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LogOut, UserRound } from 'lucide-react-native';
import { Button, Card, Screen } from '../../../components/ui';
import { FadeIn } from '../../../components/ui/FadeIn';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography } from '../../../theme';

export function AccountScreen() {
  const insets = useSafeAreaInsets();
  const { profile, business, signOut } = useAuth();

  const onSignOut = useCallback(() => {
    void signOut();
  }, [signOut]);

  return (
    <Screen>
      <View style={[styles.content, { paddingTop: insets.top + 8 }]}>
        <FadeIn style={styles.stack}>
          <Text style={styles.title}>Account</Text>
          <Card style={styles.card}>
            <View style={styles.row}>
              <UserRound size={20} color={colors.accent} />
              <View style={styles.meta}>
                <Text style={styles.name}>{profile?.name}</Text>
                <Text style={styles.copy}>{profile?.email}</Text>
                <Text style={styles.copy}>
                  {profile?.role === 'owner' ? 'Owner' : 'Employee'} · {business?.name ?? 'Business'}
                </Text>
              </View>
            </View>
          </Card>
          <Text style={styles.copy}>
            Employees can view inventory, receive stock, log usage, and scan barcodes. Ask an owner if you need a new password.
          </Text>
          <Button
            label="Sign out"
            variant="secondary"
            onPress={onSignOut}
            icon={<LogOut size={18} color={colors.text} />}
          />
        </FadeIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.huge,
  },
  stack: {
    gap: spacing.lg,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  card: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.heading,
    color: colors.text,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
