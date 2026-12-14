import { useAuth } from './useAuth';

export function useRole() {
  const { profile } = useAuth();
  const role = profile?.role ?? null;
  const isOwner = role === 'owner';
  const isEmployee = role === 'employee';

  return {
    role,
    isOwner,
    isEmployee,
    canManageInventory: isOwner,
    canViewExpenses: isOwner,
    canViewAnalytics: isOwner,
    canViewSettings: isOwner,
    canReceiveStock: isOwner || isEmployee,
    canLogUsage: isOwner || isEmployee,
  };
}
