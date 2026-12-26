import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types';
import { checkError } from './_helpers';

export const authService = {
  async signIn(email: string, password: string): Promise<{ userId: string }> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    checkError(error);
    if (!data.user) throw new Error('Login gagal. Silakan coba lagi.');
    return { userId: data.user.id };
  },

  async signUp(email: string, password: string, fullName: string): Promise<{ userId: string | undefined }> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    checkError(error);
    return { userId: data.user?.id };
  },

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    checkError(error);
  },

  async resetPassword(email: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'voltstore://reset-password',
    });
    checkError(error);
  },

  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role, phone, created_at, updated_at')
      .eq('id', userId)
      .maybeSingle();
    checkError(error);
    return (data as Profile | null) ?? null;
  },

  async updateProfile(userId: string, patch: Partial<Pick<Profile, 'full_name' | 'phone'>>): Promise<void> {
    const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
    checkError(error);
  },

  onAuthStateChange(callback: (userId: string | null) => void) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      callback(session?.user?.id ?? null);
    });
    return data.subscription;
  },
};
