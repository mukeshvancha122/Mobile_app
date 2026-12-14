import { addDoc, collection } from 'firebase/firestore';
import { ActivityAction, ActivityEvent, UserRole } from '../types/auth';
import { requireDb } from './firebase';

export async function logActivity(input: {
  businessId: string;
  action: ActivityAction;
  entityType: ActivityEvent['entityType'];
  entityId: string;
  summary: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
}) {
  const now = new Date();
  const event: ActivityEvent = {
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    summary: input.summary,
    actorId: input.actorId,
    actorName: input.actorName,
    actorRole: input.actorRole,
    createdAt: now.toISOString(),
    createdAtMs: now.getTime(),
  };
  await addDoc(collection(requireDb(), 'businesses', input.businessId, 'activity'), event);
}
