export type UserRole = 'owner' | 'employee';

export type AppUser = {
  uid: string;
  role: UserRole;
  name: string;
  email: string;
  businessId: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  updatedAt: string;
  updatedBy: string;
  updatedByName: string;
  active: boolean;
};

export type Business = {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
};

export type Invite = {
  code: string;
  businessId: string;
  businessName: string;
  role: UserRole;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  expiresAt: string;
  usedAt: string | null;
  usedBy: string | null;
};

export type ActivityAction =
  | 'sign_in'
  | 'sign_out'
  | 'business_created'
  | 'member_joined'
  | 'member_created'
  | 'member_deactivated'
  | 'member_reactivated'
  | 'invite_created'
  | 'item_created'
  | 'item_updated'
  | 'item_deleted'
  | 'stock_received'
  | 'stock_used'
  | 'expense_created'
  | 'expense_deleted'
  | 'import_completed';

export type ActivityEvent = {
  action: ActivityAction;
  entityType: 'auth' | 'business' | 'member' | 'invite' | 'inventory' | 'stock' | 'expense' | 'import';
  entityId: string;
  summary: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  createdAt: string;
  createdAtMs: number;
};

export type AuditStamp = {
  createdAt: string;
  createdAtMs: number;
  createdBy: string;
  createdByName: string;
  updatedAt: string;
  updatedBy: string;
  updatedByName: string;
};
