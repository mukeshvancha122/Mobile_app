import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  setDoc,
  where,
} from 'firebase/firestore';
import { AppUser, Business, Invite, UserRole } from '../types/auth';
import { auditCreate, createInviteCode } from '../utils/audit';
import { logActivity } from './activityService';
import { requireAuth, requireDb } from './firebase';

function authMessage(error: unknown): string {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : '';
  if (code.includes('email-already-in-use')) return 'That email already has an account.';
  if (code.includes('invalid-email')) return 'Enter a valid email address.';
  if (code.includes('weak-password')) return 'Use a password with at least 6 characters.';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'Email or password is incorrect.';
  }
  if (code.includes('too-many-requests')) return 'Too many attempts. Try again shortly.';
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}

export async function fetchUserProfile(uid: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(requireDb(), 'users', uid));
  if (!snap.exists()) {
    return null;
  }
  return { uid, ...(snap.data() as Omit<AppUser, 'uid'>) };
}

export async function fetchBusiness(businessId: string): Promise<Business | null> {
  const snap = await getDoc(doc(requireDb(), 'businesses', businessId));
  if (!snap.exists()) {
    return null;
  }
  return { id: snap.id, ...(snap.data() as Omit<Business, 'id'>) };
}

export async function signIn(email: string, password: string) {
  try {
    const credential = await signInWithEmailAndPassword(requireAuth(), email.trim(), password);
    const profile = await fetchUserProfile(credential.user.uid);
    if (profile) {
      await logActivity({
        businessId: profile.businessId,
        action: 'sign_in',
        entityType: 'auth',
        entityId: profile.uid,
        summary: `${profile.name} signed in`,
        actorId: profile.uid,
        actorName: profile.name,
        actorRole: profile.role,
      });
    }
    return profile;
  } catch (error) {
    throw new Error(authMessage(error));
  }
}

export async function signOutUser(profile?: AppUser | null) {
  try {
    if (profile) {
      await logActivity({
        businessId: profile.businessId,
        action: 'sign_out',
        entityType: 'auth',
        entityId: profile.uid,
        summary: `${profile.name} signed out`,
        actorId: profile.uid,
        actorName: profile.name,
        actorRole: profile.role,
      });
    }
  } finally {
    await signOut(requireAuth());
  }
}

export async function resetPassword(email: string) {
  try {
    await sendPasswordResetEmail(requireAuth(), email.trim());
  } catch (error) {
    throw new Error(authMessage(error));
  }
}

export async function registerOwner(input: {
  name: string;
  email: string;
  password: string;
  businessName: string;
}) {
  try {
    const credential = await createUserWithEmailAndPassword(
      requireAuth(),
      input.email.trim(),
      input.password,
    );
    const uid = credential.user.uid;
    const name = input.name.trim();
    await updateProfile(credential.user, { displayName: name });
    const db = requireDb();
    const businessRef = doc(collection(db, 'businesses'));
    const stamp = auditCreate({ uid, name });
    await setDoc(businessRef, {
      name: input.businessName.trim(),
      ownerId: uid,
      ...stamp,
    });
    const profile: Omit<AppUser, 'uid'> = {
      role: 'owner',
      name,
      email: input.email.trim().toLowerCase(),
      businessId: businessRef.id,
      active: true,
      ...stamp,
    };
    await setDoc(doc(db, 'users', uid), profile);
    await logActivity({
      businessId: businessRef.id,
      action: 'business_created',
      entityType: 'business',
      entityId: businessRef.id,
      summary: `${name} created ${input.businessName.trim()}`,
      actorId: uid,
      actorName: name,
      actorRole: 'owner',
    });
    return { uid, ...profile };
  } catch (error) {
    throw new Error(authMessage(error));
  }
}

export async function registerWithInvite(input: {
  name: string;
  email: string;
  password: string;
  code: string;
}) {
  try {
    const credential = await createUserWithEmailAndPassword(
      requireAuth(),
      input.email.trim(),
      input.password,
    );
    const uid = credential.user.uid;
    const name = input.name.trim();
    await updateProfile(credential.user, { displayName: name });
    const db = requireDb();
    const code = input.code.trim().toUpperCase();
    const inviteRef = doc(db, 'invites', code);

    const profile = await runTransaction(db, async (tx) => {
      const inviteSnap = await tx.get(inviteRef);
      if (!inviteSnap.exists()) {
        throw new Error('That invite code was not found.');
      }
      const invite = inviteSnap.data() as Invite;
      if (invite.usedBy) {
        throw new Error('That invite code has already been used.');
      }
      if (new Date(invite.expiresAt).getTime() < Date.now()) {
        throw new Error('That invite code has expired.');
      }
      const stamp = auditCreate({ uid, name });
      const next: Omit<AppUser, 'uid'> & { createdAtMs: number; joinedWithInvite: string } = {
        role: invite.role,
        name,
        email: input.email.trim().toLowerCase(),
        businessId: invite.businessId,
        active: true,
        createdAt: stamp.createdAt,
        createdAtMs: stamp.createdAtMs,
        createdBy: invite.createdBy,
        createdByName: invite.createdByName,
        updatedAt: stamp.updatedAt,
        updatedBy: uid,
        updatedByName: name,
        joinedWithInvite: code,
      };
      tx.update(inviteRef, {
        usedAt: stamp.createdAt,
        usedBy: uid,
        usedByName: name,
      });
      tx.set(doc(db, 'users', uid), next);
      return { uid, ...next };
    });

    await logActivity({
      businessId: profile.businessId,
      action: 'member_joined',
      entityType: 'member',
      entityId: uid,
      summary: `${name} joined as ${profile.role}`,
      actorId: uid,
      actorName: name,
      actorRole: profile.role,
    });
    return profile;
  } catch (error) {
    throw new Error(authMessage(error));
  }
}

export async function createInvite(actor: AppUser, role: UserRole) {
  const db = requireDb();
  const code = createInviteCode();
  const stamp = auditCreate({ uid: actor.uid, name: actor.name });
  const business = await fetchBusiness(actor.businessId);
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  await setDoc(doc(db, 'invites', code), {
    code,
    businessId: actor.businessId,
    businessName: business?.name ?? 'Forge Ops',
    role,
    expiresAt: expires,
    usedAt: null,
    usedBy: null,
    createdAt: stamp.createdAt,
    createdBy: stamp.createdBy,
    createdByName: stamp.createdByName,
  });
  await logActivity({
    businessId: actor.businessId,
    action: 'invite_created',
    entityType: 'invite',
    entityId: code,
    summary: `${actor.name} created a ${role} invite`,
    actorId: actor.uid,
    actorName: actor.name,
    actorRole: actor.role,
  });
  return code;
}

export async function listBusinessMembers(businessId: string): Promise<AppUser[]> {
  const snap = await getDocs(query(collection(requireDb(), 'users'), where('businessId', '==', businessId)));
  return snap.docs.map((item) => ({ uid: item.id, ...(item.data() as Omit<AppUser, 'uid'>) }));
}
