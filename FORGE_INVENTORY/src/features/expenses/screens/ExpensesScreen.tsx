import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Receipt } from 'lucide-react-native';
import { EmptyState, Screen } from '../../../components/ui';
import { colors, spacing, typography } from '../../../theme';

export function ExpensesScreen() {
  const insets = useSafeAreaInsets();
  return (
    <Screen>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>Expenses</Text>
        <Text style={styles.copy}>Monthly spend, categories, and receipts.</Text>
      </View>
      <EmptyState
        icon={<Receipt size={28} color={colors.textSecondary} />}
        title="Expenses open in the next phase"
        message="Owners will add monthly expenses here, with who created each record and when."
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: 4,
  },
  title: {
    ...typography.display,
    color: colors.text,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
  },
});
