import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { adminService, AdminUserRecord } from '../services/adminService';
import { getSupabaseClient, isSupabaseConfigured } from '../services/supabase';

export type AdminAuthStatus =
  | 'initializing'
  | 'unauthenticated'
  | 'unauthorized'
  | 'authenticated';

interface AdminAuthContextValue {
  status: AdminAuthStatus;
  session: Session | null;
  admin: AdminUserRecord | null;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AdminAuthStatus>('initializing');
  const [session, setSession] = useState<Session | null>(null);
  const [admin, setAdmin] = useState<AdminUserRecord | null>(null);
  const configured = isSupabaseConfigured();

  const verifyAdminSession = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    if (!nextSession?.user) {
      setAdmin(null);
      setStatus('unauthenticated');
      return;
    }

    try {
      const adminRecord = await adminService.fetchCurrentAdmin(nextSession.user.id);
      if (!adminRecord) {
        setAdmin(null);
        setStatus('unauthorized');
        return;
      }
      setAdmin(adminRecord);
      setStatus('authenticated');
    } catch {
      setAdmin(null);
      setStatus('unauthorized');
    }
  }, []);

  useEffect(() => {
    if (!configured) {
      setStatus('unauthenticated');
      return;
    }

    let mounted = true;
    getSupabaseClient()
      .auth.getSession()
      .then(({ data }) => {
        if (mounted) void verifyAdminSession(data.session);
      })
      .catch(() => {
        if (mounted) setStatus('unauthenticated');
      });

    const { data: sub } = getSupabaseClient().auth.onAuthStateChange(
      (_event, nextSession) => {
        if (mounted) void verifyAdminSession(nextSession);
      }
    );

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [configured, verifyAdminSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!configured) {
      return 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.';
    }
    const { data, error } = await getSupabaseClient().auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) return error.message;
    if (data.session?.user) {
      const adminRecord = await adminService.fetchCurrentAdmin(data.session.user.id);
      if (adminRecord) {
        await adminService.logEvent('admin_login', 'admin_users', adminRecord.id);
      }
    }
    return null;
  }, [configured]);

  const signOut = useCallback(async () => {
    if (configured) {
      await getSupabaseClient().auth.signOut();
    }
    setSession(null);
    setAdmin(null);
    setStatus('unauthenticated');
  }, [configured]);

  return (
    <AdminAuthContext.Provider
      value={{
        status,
        session,
        admin,
        isConfigured: configured,
        signIn,
        signOut,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
}
