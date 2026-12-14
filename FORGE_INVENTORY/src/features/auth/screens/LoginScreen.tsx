import React, { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LogIn, Mail, Warehouse } from 'lucide-react-native';
import { Button, Input, Screen } from '../../../components/ui';
import { FadeIn } from '../../../components/ui/FadeIn';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography } from '../../../theme';
import { AuthStackParamList } from '../../../types/navigation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { signInWithEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = useCallback(async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }, [email, password, signInWithEmail]);

  const goOwner = useCallback(() => navigation.navigate('RegisterOwner'), [navigation]);
  const goJoin = useCallback(() => navigation.navigate('JoinInvite'), [navigation]);
  const goReset = useCallback(() => navigation.navigate('ResetPassword'), [navigation]);

  return (
    <Screen>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <FadeIn>
            <View style={styles.icon}>
              <Warehouse size={26} color={colors.accent} />
            </View>
            <Text style={styles.kicker}>Forge Ops</Text>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.copy}>Sign in to your business workspace.</Text>
          </FadeIn>
          <FadeIn delay={40} style={styles.form}>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              placeholder="you@business.com"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              placeholder="Your password"
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button
              label="Sign in"
              onPress={onSubmit}
              loading={busy}
              icon={<LogIn size={18} color={colors.white} />}
            />
            <Pressable onPress={goReset} accessibilityRole="button" style={styles.link}>
              <Mail size={16} color={colors.accent} />
              <Text style={styles.linkText}>Forgot password</Text>
            </Pressable>
          </FadeIn>
          <FadeIn delay={80} style={styles.form}>
            <Button label="Create a business" variant="secondary" onPress={goOwner} />
            <Button label="Join with invite code" variant="ghost" onPress={goJoin} />
          </FadeIn>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    padding: spacing.xl,
    paddingTop: 72,
    gap: spacing.xl,
  },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  kicker: {
    ...typography.caption,
    color: colors.accent,
    fontWeight: '600',
  },
  title: {
    ...typography.display,
    color: colors.text,
    marginTop: 4,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  form: {
    gap: spacing.md,
  },
  error: {
    ...typography.caption,
    color: colors.error,
  },
  link: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  linkText: {
    ...typography.bodyMedium,
    color: colors.accent,
  },
});
