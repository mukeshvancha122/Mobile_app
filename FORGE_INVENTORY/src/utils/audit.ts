import { AuditStamp } from '../types/auth';

export function auditCreate(actor: { uid: string; name: string }): AuditStamp {
  const now = new Date();
  const iso = now.toISOString();
  return {
    createdAt: iso,
    createdAtMs: now.getTime(),
    createdBy: actor.uid,
    createdByName: actor.name,
    updatedAt: iso,
    updatedBy: actor.uid,
    updatedByName: actor.name,
  };
}

export function auditUpdate(actor: { uid: string; name: string }) {
  const now = new Date();
  return {
    updatedAt: now.toISOString(),
    updatedBy: actor.uid,
    updatedByName: actor.name,
  };
}

export function createInviteCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i += 1) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return code;
}
