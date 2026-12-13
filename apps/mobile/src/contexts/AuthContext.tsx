import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { useLanguage } from '../hooks/useLanguage';
import { authService, ProfileRecord } from '../services/authService';
import { getSupabaseClient, isSupabaseConfigured } from '../services/supabase';

export type AuthStatus =
  | 'initializing'
  | 'unauthenticated'
  | 'authenticated'
  | 'email_verification_pending'
  | 'phone_verification_pending'
  | 'recovery_in_progress'
  | 'session_expired'
  | 'error';

interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  user: User | null;
  profile: ProfileRecord | null;
  isConfigured: boolean;
  errorMessage: string | null;
  pendingDestination: string | null;
  setPendingVerification: (
    type: 'email_verification_pending' | 'phone_verification_pending',
    destination: string
  ) => void;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { currentLanguage } = useLanguage();
  const [status, setStatus] = useState<AuthStatus>('initializing');
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingDestination, setPendingDestination] = useState<string | null>(null);
  const configured = isSupabaseConfigured();

  const syncSession = useCallback(
    async (nextSession: Session | null) => {
      setSession(nextSession);
      if (!nextSession?.user) {
        setProfile(null);
        setStatus('unauthenticated');
        return;
      }

      try {
        const ensured = await authService.ensureProfile(
          nextSession.user,
          currentLanguage
        );
        setProfile(ensured);
        setStatus('authenticated');
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : 'Failed to load profile'
        );
        setStatus('error');
      }
    },
    [currentLanguage]
  );

  useEffect(() => {
    if (!configured) {
      setStatus('unauthenticated');
      return;
    }

    let mounted = true;
    authService
      .getSession()
      .then((initialSession) => {
        if (mounted) {
          void syncSession(initialSession);
        }
      })
      .catch(() => {
        if (mounted) {
          setStatus('unauthenticated');
        }
      });

    const { data: subscription } = getSupabaseClient().auth.onAuthStateChange(
      (event, nextSession) => {
        if (!mounted) return;
        if (event === 'PASSWORD_RECOVERY') {
          setSession(nextSession);
          setStatus('recovery_in_progress');
          return;
        }
        if (event === 'SIGNED_OUT') {
          setSession(null);
          setProfile(null);
          setStatus('unauthenticated');
          return;
        }
        void syncSession(nextSession);
      }
    );

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [configured, syncSession]);

  const setPendingVerification = useCallback(
    (
      type: 'email_verification_pending' | 'phone_verification_pending',
      destination: string
    ) => {
      setPendingDestination(destination);
      setStatus(type);
    },
    []
  );

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return;
    const updated = await authService.ensureProfile(session.user, currentLanguage);
    setProfile(updated);
  }, [session, currentLanguage]);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
    setProfile(null);
    setPendingDestination(null);
    setStatus('unauthenticated');
  }, []);

  const clearError = useCallback(() => setErrorMessage(null), []);

  return (
    <AuthContext.Provider
      value={{
        status,
        session,
        user: session?.user ?? null,
        profile,
        isConfigured: configured,
        errorMessage,
        pendingDestination,
        setPendingVerification,
        refreshProfile,
        signOut,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
