/* eslint-disable react-hooks/set-state-in-effect -- provider auth mengelola state loading dari sumber eksternal (Supabase) */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { authService } from '@/services/authService';
import type { Profile, Role } from '@/types';

interface AuthContextValue {
  session: Session | null;
  userId: string | null;
  profile: Profile | null;
  role: Role | null;
  loading: boolean;
  profileLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  const userId = session?.user?.id ?? null;

  // 1) Restore sesi awal + berlangganan perubahan auth.
  //    PENTING: callback onAuthStateChange TIDAK memanggil Supabase lain
  //    (mencegah deadlock lock auth). Pemuatan profil dilakukan di efek terpisah.
  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (mounted) setSession(data.session);
      })
      .catch(() => {
        /* abaikan; Supabase mungkin belum dikonfigurasi */
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const { data } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setLoading(false);
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  // 2) Muat profil setiap kali user id berubah (di luar callback auth).
  useEffect(() => {
    let mounted = true;

    if (!userId) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }

    setProfileLoading(true);
    authService
      .getProfile(userId)
      .then((p) => {
        if (mounted) setProfile(p);
      })
      .catch(() => {
        if (mounted) setProfile(null);
      })
      .finally(() => {
        if (mounted) setProfileLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [userId]);

  const signIn = useCallback(async (email: string, password: string) => {
    await authService.signIn(email, password);
    // Sesi akan masuk lewat onAuthStateChange; set langsung untuk keandalan.
    const { data } = await supabase.auth.getSession();
    if (data.session) setSession(data.session);
  }, []);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    const { userId: newId } = await authService.signUp(email, password, fullName);
    const { data } = await supabase.auth.getSession();
    if (data.session) {
      setSession(data.session);
      return { needsConfirmation: false };
    }
    return { needsConfirmation: Boolean(newId) };
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setProfile(null);
    setSession(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!userId) return;
    setProfileLoading(true);
    try {
      const p = await authService.getProfile(userId);
      setProfile(p);
    } finally {
      setProfileLoading(false);
    }
  }, [userId]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      userId,
      profile,
      role: profile?.role ?? null,
      loading,
      profileLoading,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [session, userId, profile, loading, profileLoading, signIn, signUp, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
