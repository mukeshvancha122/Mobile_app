import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Mail } from 'lucide-react-native';
import { Button, Input, Screen, useToast } from '../../../components/ui';
import { FadeIn } from '../../../components/ui/FadeIn';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography } from '../../../theme';

export function ResetPasswordScreen() {
  const { sendReset } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = useCallback(async () => {
    setError(null);
    if (!email.trim()) {
      setError('Enter the email for this account.');
      return;
    }
    setBusy(true);
    try {
      await sendReset(email);
      showToast('Reset email sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send the reset email.');
    } finally {
      setBusy(false);
    }
  }, [email, sendReset, showToast]);

  return (
    <Screen>
      <View style={styles.content}>
        <FadeIn style={styles.form}>
          <Text style={styles.copy}>We will email a link to choose a new password.</Text>
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@business.com"
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button
            label="Send reset link"
            onPress={onSubmit}
            loading={busy}
            icon={<Mail size={18} color={colors.white} />}
          />
        </FadeIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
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
