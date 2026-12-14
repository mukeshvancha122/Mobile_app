import { deleteApp, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  inMemoryPersistence,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { AppUser, Business, UserRole } from '../types/auth';
import { auditCreate, auditUpdate } from '../utils/audit';
import { logActivity } from './activityService';
import { firebaseConfig, requireAuth, requireDb } from './firebase';

function authMessage(error: unknown): string {
  const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : '';
  if (code.includes('email-already-in-use')) return 'That email already has an account.';
  if (code.includes('invalid-email')) return 'Enter a valid email address.';
  if (code.includes('weak-password')) return 'Use a password with at least 6 characters.';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return 'Email or password is incorrect.';
  }
  if (code.includes('too-many-requests')) return 'Too many attempts. Try again shortly.';
  if (code.includes('operation-not-allowed') || code.includes('configuration-not-found')) {
    return 'Email and password sign-in is not enabled for this Firebase project yet.';
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}

function provisionId(email: string) {
  const id = email.trim().toLowerCase();
  if (!id || id.includes('/')) {
    throw new Error('Enter a valid email address.');
  }
  return id;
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
    if (!profile) {
      await signOut(requireAuth());
      throw new Error('This account is not set up yet. Ask an owner for access.');
    }
    if (profile.active === false) {
      await signOut(requireAuth());
      throw new Error('This account is turned off. Ask an owner to restore access.');
    }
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

export async function createMemberAccount(
  actor: AppUser,
  input: { name: string; email: string; password: string; role: UserRole },
) {
  if (actor.role !== 'owner') {
    throw new Error('Only an owner can create accounts.');
  }
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!name || !email || input.password.length < 6) {
    throw new Error('Enter a name, email, and a password of at least 6 characters.');
  }

  const db = requireDb();
  const stamp = auditCreate({ uid: actor.uid, name: actor.name });
  const provisionRef = doc(db, 'accountProvisions', provisionId(email));
  const existing = await getDoc(provisionRef);
  if (existing.exists() && existing.data().usedBy) {
    throw new Error('That email already has an account.');
  }

  await setDoc(provisionRef, {
    email,
    name,
    role: input.role,
    businessId: actor.businessId,
    createdBy: actor.uid,
    createdByName: actor.name,
    createdAt: stamp.createdAt,
    createdAtMs: stamp.createdAtMs,
    usedBy: null,
    usedAt: null,
  });

  const secondary = initializeApp(firebaseConfig, `provision-${Date.now()}`);
  const secondaryAuth = getAuth(secondary);
  try {
    await setPersistence(secondaryAuth, inMemoryPersistence);
    const credential = await createUserWithEmailAndPassword(secondaryAuth, email, input.password);
    const uid = credential.user.uid;
    await updateProfile(credential.user, { displayName: name });
    const secondaryDb = getFirestore(secondary);
    const usedAt = new Date().toISOString();
    await updateDoc(doc(secondaryDb, 'accountProvisions', provisionId(email)), {
      usedBy: uid,
      usedAt,
    });
    await setDoc(doc(secondaryDb, 'users', uid), {
      role: input.role,
      name,
      email,
      businessId: actor.businessId,
      active: true,
      createdAt: stamp.createdAt,
      createdAtMs: stamp.createdAtMs,
      createdBy: actor.uid,
      createdByName: actor.name,
      updatedAt: stamp.updatedAt,
      updatedBy: actor.uid,
      updatedByName: actor.name,
      provisionedFrom: email,
    });
    await signOut(secondaryAuth);
    await logActivity({
      businessId: actor.businessId,
      action: 'member_created',
      entityType: 'member',
      entityId: uid,
      summary: `${actor.name} created ${name} as ${input.role}`,
      actorId: actor.uid,
      actorName: actor.name,
      actorRole: actor.role,
    });
    return { email, password: input.password, name, role: input.role };
  } catch (error) {
    throw new Error(authMessage(error));
  } finally {
    await deleteApp(secondary).catch(() => undefined);
  }
}

export async function setMemberActive(actor: AppUser, member: AppUser, active: boolean) {
  if (actor.role !== 'owner') {
    throw new Error('Only an owner can change account access.');
  }
  if (member.uid === actor.uid) {
    throw new Error('You cannot turn off your own account.');
  }
  await updateDoc(doc(requireDb(), 'users', member.uid), {
    active,
    ...auditUpdate({ uid: actor.uid, name: actor.name }),
  });
  await logActivity({
    businessId: actor.businessId,
    action: active ? 'member_reactivated' : 'member_deactivated',
    entityType: 'member',
    entityId: member.uid,
    summary: `${actor.name} ${active ? 'restored' : 'turned off'} ${member.name}`,
    actorId: actor.uid,
    actorName: actor.name,
    actorRole: actor.role,
  });
}

export async function listBusinessMembers(businessId: string): Promise<AppUser[]> {
  const snap = await getDocs(query(collection(requireDb(), 'users'), where('businessId', '==', businessId)));
  return snap.docs.map((item) => ({ uid: item.id, ...(item.data() as Omit<AppUser, 'uid'>) }));
}
