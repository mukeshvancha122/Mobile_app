import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Download, LogOut, RotateCcw, Trash2, UserPlus, Users } from 'lucide-react-native';
import { Button, Card, Screen, useToast } from '../../../components/ui';
import { FadeIn } from '../../../components/ui/FadeIn';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography } from '../../../theme';
import { AppUser, UserRole } from '../../../types/auth';
import { confirmAction } from '../../../utils/confirm';
import { exportInventory } from '../../../utils/excel';
import { createInvite, listBusinessMembers } from '../../../services/authService';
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
  const [inviteBusy, setInviteBusy] = useState<UserRole | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [inviteRole, setInviteRole] = useState<UserRole | null>(null);
  const [members, setMembers] = useState<AppUser[]>([]);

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
  }, [businessId, showToast]);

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

  const onInvite = useCallback(
    (role: UserRole) => {
      if (!profile) return;
      setInviteBusy(role);
      void createInvite(profile, role)
        .then((code) => {
          setInviteCode(code);
          setInviteRole(role);
          showToast(`${role === 'owner' ? 'Owner' : 'Employee'} invite ready`);
        })
        .catch((err) => {
          showToast(err instanceof Error ? err.message : 'Could not create invite', 'error');
        })
        .finally(() => setInviteBusy(null));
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
              Any owner can invite another owner or an employee. Invite codes expire in 7 days and can be used once.
            </Text>
            {members.map((member) => (
              <View key={member.uid} style={styles.member}>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.copy}>
                  {member.role === 'owner' ? 'Owner' : 'Employee'} · {member.email}
                </Text>
                <Text style={styles.copy}>
                  Joined {formatStamp(member.createdAt)} · invited by {member.createdByName}
                </Text>
              </View>
            ))}
            <Button
              label="Invite owner"
              variant="secondary"
              onPress={() => onInvite('owner')}
              loading={inviteBusy === 'owner'}
              icon={<UserPlus size={18} color={colors.text} />}
            />
            <Button
              label="Invite employee"
              variant="secondary"
              onPress={() => onInvite('employee')}
              loading={inviteBusy === 'employee'}
              icon={<UserPlus size={18} color={colors.text} />}
            />
            {inviteCode ? (
              <Text style={styles.code}>
                {inviteRole === 'owner' ? 'Owner' : 'Employee'} code · {inviteCode}
              </Text>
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
  code: {
    ...typography.heading,
    color: colors.accent,
  },
  footnote: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
