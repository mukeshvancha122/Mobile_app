import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { KeyRound } from 'lucide-react-native';
import { Card, Screen } from '../../../components/ui';
import { FadeIn } from '../../../components/ui/FadeIn';
import { colors, spacing, typography } from '../../../theme';

export function SetupScreen() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <FadeIn>
          <View style={styles.icon}>
            <KeyRound size={26} color={colors.accent} />
          </View>
          <Text style={styles.kicker}>Forge Ops</Text>
          <Text style={styles.title}>Connect Firebase</Text>
          <Text style={styles.copy}>
            Add your project keys, then restart Expo so Auth and Firestore can load.
          </Text>
        </FadeIn>
        <FadeIn delay={40}>
          <Card style={styles.card}>
            <Text style={styles.heading}>Required keys</Text>
            <Text style={styles.mono}>EXPO_PUBLIC_FIREBASE_API_KEY</Text>
            <Text style={styles.mono}>EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN</Text>
            <Text style={styles.mono}>EXPO_PUBLIC_FIREBASE_PROJECT_ID</Text>
            <Text style={styles.mono}>EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET</Text>
            <Text style={styles.mono}>EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID</Text>
            <Text style={styles.mono}>EXPO_PUBLIC_FIREBASE_APP_ID</Text>
            <Text style={styles.copy}>
              Copy .env.example to .env, paste the values from your Firebase web app, enable Email/Password
              sign-in, create a Firestore database, then deploy firestore.rules and firestore.indexes.json.
            </Text>
          </Card>
        </FadeIn>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingTop: 72,
    gap: spacing.lg,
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
  card: {
    gap: spacing.sm,
  },
  heading: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  mono: {
    ...typography.caption,
    color: colors.text,
    flexShrink: 1,
  },
});
