import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { UserPlus } from 'lucide-react-native';
import { Button, Input, Screen } from '../../../components/ui';
import { FadeIn } from '../../../components/ui/FadeIn';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography } from '../../../theme';
import { AuthStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'JoinInvite'>;

export function JoinInviteScreen(_props: Props) {
  const { joinWithInvite } = useAuth();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = useCallback(async () => {
    setError(null);
    if (!name.trim() || !code.trim() || !email.trim() || password.length < 6) {
      setError('Enter your name, invite code, email, and a password of at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      await joinWithInvite({ name, email, password, code });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join this business.');
    } finally {
      setBusy(false);
    }
  }, [code, email, joinWithInvite, name, password]);

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <FadeIn style={styles.form}>
            <Text style={styles.copy}>
              Use the invite code from an owner. The code sets whether you join as an owner or an employee.
            </Text>
            <Input label="Your name" value={name} onChangeText={setName} placeholder="Jordan Lee" />
            <Input
              label="Invite code"
              value={code}
              onChangeText={setCode}
              autoCapitalize="characters"
              placeholder="ABCD2345"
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
              label="Join business"
              onPress={onSubmit}
              loading={busy}
              icon={<UserPlus size={18} color={colors.white} />}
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
