import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Download, LogOut, RotateCcw, Trash2, UserPlus, Users } from 'lucide-react-native';
import { Button, Card, Chip, Input, Screen, useToast } from '../../../components/ui';
import { FadeIn } from '../../../components/ui/FadeIn';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography } from '../../../theme';
import { AppUser, UserRole } from '../../../types/auth';
import { confirmAction } from '../../../utils/confirm';
import { exportInventory } from '../../../utils/excel';
import { createMemberAccount, listBusinessMembers, setMemberActive } from '../../../services/authService';
import { useInventory } from '../hooks/InventoryContext';

function formatStamp(iso?: string) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString();
}

export function SettingsScreen() {
  const { items, clearData, restoreSample } = useInventory();
  const { profile, business, signOut } = useAuth();
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [members, setMembers] = useState<AppUser[]>([]);
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPassword, setMemberPassword] = useState('');
  const [memberRole, setMemberRole] = useState<UserRole>('employee');
  const [creating, setCreating] = useState(false);
  const [issued, setIssued] = useState<{ email: string; password: string; role: UserRole } | null>(null);
  const [membersTick, setMembersTick] = useState(0);

  const businessId = profile?.businessId;

  useEffect(() => {
    if (!businessId) return;
    let cancelled = false;
    void (async () => {
      try {
        const next = await listBusinessMembers(businessId);
        if (!cancelled) {
          setMembers(next.sort((a, b) => a.name.localeCompare(b.name)));
        }
      } catch (err) {
        if (!cancelled) {
          showToast(err instanceof Error ? err.message : 'Could not load members', 'error');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [businessId, membersTick, showToast]);

  const onExport = useCallback(async () => {
    setBusy(true);
    try {
      await exportInventory(items);
      showToast('Export ready');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Export failed', 'error');
    } finally {
      setBusy(false);
    }
  }, [items, showToast]);

  const onClear = useCallback(() => {
    confirmAction(
      'Clear inventory',
      'This removes the local preview inventory on this device.',
      'Clear',
      () => {
        void clearData().then(() => showToast('Inventory cleared'));
      },
      true,
    );
  }, [clearData, showToast]);

  const onRestore = useCallback(() => {
    confirmAction('Restore sample data', 'Replace local preview inventory with the sample catalog?', 'Restore', () => {
      void restoreSample().then(() => showToast('Sample data restored'));
    });
  }, [restoreSample, showToast]);

  const onCreateMember = useCallback(() => {
    if (!profile) return;
    setCreating(true);
    void createMemberAccount(profile, {
      name: memberName,
      email: memberEmail,
      password: memberPassword,
      role: memberRole,
    })
      .then((created) => {
        setIssued({ email: created.email, password: created.password, role: created.role });
        setMemberName('');
        setMemberEmail('');
        setMemberPassword('');
        setMembersTick((value) => value + 1);
        showToast('Account created');
      })
      .catch((err) => {
        showToast(err instanceof Error ? err.message : 'Could not create the account', 'error');
      })
      .finally(() => setCreating(false));
  }, [memberEmail, memberName, memberPassword, memberRole, profile, showToast]);

  const onToggleMember = useCallback(
    (member: AppUser) => {
      if (!profile) return;
      const nextActive = member.active === false;
      confirmAction(
        nextActive ? 'Restore access' : 'Turn off account',
        nextActive
          ? `${member.name} will be able to sign in again.`
          : `${member.name} will no longer be able to sign in.`,
        nextActive ? 'Restore' : 'Turn off',
        () => {
          void setMemberActive(profile, member, nextActive)
            .then(() => {
              setMembersTick((value) => value + 1);
              showToast(nextActive ? 'Access restored' : 'Account turned off');
            })
            .catch((err) => {
              showToast(err instanceof Error ? err.message : 'Could not update access', 'error');
            });
        },
        !nextActive,
      );
    },
    [profile, showToast],
  );

  const onSignOut = useCallback(() => {
    void signOut();
  }, [signOut]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content}>
        <FadeIn style={styles.stack}>
          <Text style={styles.title}>Settings</Text>
          <Card style={styles.card}>
            <Text style={styles.heading}>Business</Text>
            <Text style={styles.copy}>{business?.name ?? 'Business'}</Text>
            <Text style={styles.copy}>
              Signed in as {profile?.name} · {profile?.email}
            </Text>
            <Text style={styles.copy}>Role · Owner</Text>
            <Text style={styles.copy}>Created {formatStamp(business?.createdAt)}</Text>
            <Text style={styles.copy}>Created by {business?.createdByName ?? profile?.name}</Text>
          </Card>

          <Card style={styles.card}>
            <View style={styles.row}>
              <Users size={18} color={colors.accent} />
              <Text style={styles.heading}>Team</Text>
            </View>
            <Text style={styles.copy}>
              Owners create each account and share the email and password. People cannot sign themselves up.
            </Text>
            {members.map((member) => (
              <View key={member.uid} style={styles.member}>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.copy}>
                  {member.role === 'owner' ? 'Owner' : 'Employee'} · {member.email}
                  {member.active === false ? ' · Off' : ''}
                </Text>
                <Text style={styles.copy}>
                  Created {formatStamp(member.createdAt)} · by {member.createdByName}
                </Text>
                {member.uid !== profile?.uid ? (
                  <Button
                    label={member.active === false ? 'Restore access' : 'Turn off account'}
                    variant={member.active === false ? 'secondary' : 'danger'}
                    onPress={() => onToggleMember(member)}
                  />
                ) : null}
              </View>
            ))}
            <Input label="Name" value={memberName} onChangeText={setMemberName} placeholder="Jordan Lee" />
            <Input
              label="Email"
              value={memberEmail}
              onChangeText={setMemberEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="jordan@business.com"
            />
            <Input
              label="Password"
              value={memberPassword}
              onChangeText={setMemberPassword}
              secureTextEntry
              placeholder="At least 6 characters"
            />
            <View style={styles.roles}>
              <Chip label="Employee" selected={memberRole === 'employee'} onPress={() => setMemberRole('employee')} />
              <Chip label="Owner" selected={memberRole === 'owner'} onPress={() => setMemberRole('owner')} />
            </View>
            <Button
              label="Create account"
              onPress={onCreateMember}
              loading={creating}
              icon={<UserPlus size={18} color={colors.white} />}
            />
            {issued ? (
              <View style={styles.issued}>
                <Text style={styles.memberName}>Share these credentials</Text>
                <Text style={styles.copy}>Email · {issued.email}</Text>
                <Text style={styles.copy}>Password · {issued.password}</Text>
                <Text style={styles.copy}>Role · {issued.role === 'owner' ? 'Owner' : 'Employee'}</Text>
              </View>
            ) : null}
          </Card>

          <Card style={styles.card}>
            <Text style={styles.heading}>Appearance</Text>
            <Text style={styles.copy}>
              Light theme, deep teal accent, and generous spacing keep daily inventory work easy to scan.
            </Text>
          </Card>

          <Card style={styles.card}>
            <Text style={styles.heading}>Local preview data</Text>
            <Text style={styles.copy}>
              {items.length} items are still stored on this device until inventory moves to Firestore.
            </Text>
            <Button
              label="Export inventory"
              variant="secondary"
              onPress={onExport}
              loading={busy}
              icon={<Download size={18} color={colors.text} />}
            />
            <Button
              label="Restore sample data"
              variant="secondary"
              onPress={onRestore}
              icon={<RotateCcw size={18} color={colors.text} />}
            />
            <Button
              label="Clear data"
              variant="danger"
              onPress={onClear}
              icon={<Trash2 size={18} color={colors.error} />}
            />
          </Card>

          <Button
            label="Sign out"
            variant="secondary"
            onPress={onSignOut}
            icon={<LogOut size={18} color={colors.text} />}
          />
          <Text style={styles.footnote}>Forge Ops · signed workspace</Text>
        </FadeIn>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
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
    gap: spacing.md,
  },
  heading: {
    ...typography.heading,
    color: colors.text,
  },
  copy: {
    ...typography.body,
    color: colors.textSecondary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  member: {
    gap: 2,
    paddingVertical: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  memberName: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  roles: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  issued: {
    gap: 4,
    padding: spacing.md,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
  },
  footnote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
