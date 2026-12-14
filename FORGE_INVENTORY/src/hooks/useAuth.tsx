import { onAuthStateChanged } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth, isFirebaseConfigured } from '../services/firebase';
import {
  fetchBusiness,
  fetchUserProfile,
  registerOwner,
  registerWithInvite,
  resetPassword,
  signIn,
  signOutUser,
} from '../services/authService';
import { AppUser, Business } from '../types/auth';

type AuthContextValue = {
  configured: boolean;
  initializing: boolean;
  profile: AppUser | null;
  business: Business | null;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  createOwnerAccount: (input: {
    name: string;
    email: string;
    password: string;
    businessName: string;
  }) => Promise<void>;
  joinWithInvite: (input: {
    name: string;
    email: string;
    password: string;
    code: string;
  }) => Promise<void>;
  sendReset: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [initializing, setInitializing] = useState(Boolean(auth));
  const [profile, setProfile] = useState<AppUser | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);

  const loadProfile = useCallback(async (uid: string) => {
    const next = await fetchUserProfile(uid);
    setProfile(next);
    if (next?.businessId) {
      setBusiness(await fetchBusiness(next.businessId));
    } else {
      setBusiness(null);
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      void (async () => {
        try {
          if (user) {
            await loadProfile(user.uid);
          } else {
            setProfile(null);
            setBusiness(null);
          }
        } finally {
          setInitializing(false);
        }
      })();
    });
    return unsubscribe;
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (auth?.currentUser) {
      await loadProfile(auth.currentUser.uid);
    }
  }, [loadProfile]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const next = await signIn(email, password);
      if (!next) {
        throw new Error('This account is not linked to a business yet.');
      }
      setProfile(next);
      setBusiness(await fetchBusiness(next.businessId));
    },
    [],
  );

  const createOwnerAccount = useCallback(
    async (input: { name: string; email: string; password: string; businessName: string }) => {
      const next = await registerOwner(input);
      setProfile(next);
      setBusiness(await fetchBusiness(next.businessId));
    },
    [],
  );

  const joinWithInvite = useCallback(
    async (input: { name: string; email: string; password: string; code: string }) => {
      const next = await registerWithInvite(input);
      setProfile(next);
      setBusiness(await fetchBusiness(next.businessId));
    },
    [],
  );

  const sendReset = useCallback(async (email: string) => {
    await resetPassword(email);
  }, []);

  const signOut = useCallback(async () => {
    await signOutUser(profile);
    setProfile(null);
    setBusiness(null);
  }, [profile]);

  const value = useMemo(
    () => ({
      configured: isFirebaseConfigured,
      initializing,
      profile,
      business,
      signInWithEmail,
      createOwnerAccount,
      joinWithInvite,
      sendReset,
      signOut,
      refreshProfile,
    }),
    [
      business,
      createOwnerAccount,
      initializing,
      joinWithInvite,
      profile,
      refreshProfile,
      sendReset,
      signInWithEmail,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
