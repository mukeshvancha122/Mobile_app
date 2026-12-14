import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Building2 } from 'lucide-react-native';
import { Button, Input, Screen } from '../../../components/ui';
import { FadeIn } from '../../../components/ui/FadeIn';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography } from '../../../theme';
import { AuthStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'RegisterOwner'>;

export function RegisterOwnerScreen(_props: Props) {
  const { createOwnerAccount } = useAuth();
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = useCallback(async () => {
    setError(null);
    if (!name.trim() || !businessName.trim() || !email.trim() || password.length < 6) {
      setError('Enter your name, business, email, and a password of at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      await createOwnerAccount({ name, email, password, businessName });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create the business.');
    } finally {
      setBusy(false);
    }
  }, [businessName, createOwnerAccount, email, name, password]);

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <FadeIn style={styles.form}>
            <Text style={styles.copy}>
              You become the founding owner. After this, owners create every other account and share the email and password.
            </Text>
            <Input label="Your name" value={name} onChangeText={setName} placeholder="Alex Chen" />
            <Input
              label="Business name"
              value={businessName}
              onChangeText={setBusinessName}
              placeholder="North Kitchen"
            />
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@business.com"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="At least 6 characters"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button
              label="Create business"
              onPress={onSubmit}
              loading={busy}
              icon={<Building2 size={18} color={colors.white} />}
            />
          </FadeIn>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
    paddingBottom: spacing.huge,
  },
  form: {
    gap: spacing.md,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
  },
  error: {
    ...typography.caption,
    color: colors.error,
  },
});
