import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { colors } from '@/constants/theme';
import { useAuth } from './AuthContext';
import { isRoleGroup, PUBLIC_PATHS, roleGroup, roleHome } from './nav';
import type { Role } from '@/types';

/** Route root yang hanya boleh diakses role tertentu (selain itu dialihkan). */
const ROLE_ONLY: Record<string, Role[]> = {
  suppliers: ['owner'],
  purchases: ['owner'],
  sales: ['owner'],
  audit: ['owner'],
  employees: ['owner'],
  'stock-opname': ['warehouse'],
  'stock-movements': ['owner', 'warehouse'],
};

/**
 * Guard navigasi berbasis sesi & role.
 * - Belum login  -> /login
 * - Sudah login di halaman publik -> beranda role (atau "/" bila role belum termuat)
 * - Mengakses grup role lain / route terbatas -> beranda role sendiri
 * Keamanan data tetap di RLS Supabase; guard ini hanya UX.
 */
export function RootGuard() {
  const { session, role, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const seg0 = segments[0] as string | undefined;
    const onPublic = seg0 != null && PUBLIC_PATHS.includes(seg0);
    const group = roleGroup(role);

    if (!session) {
      if (!onPublic) router.replace('/login');
      return;
    }

    // Sudah login. Jangan biarkan tetap di halaman publik.
    if (onPublic) {
      router.replace(role ? roleHome(role) : '/');
      return;
    }

    // Blokir akses ke grup role yang bukan miliknya.
    if (isRoleGroup(seg0) && group != null && seg0 !== group) {
      router.replace(roleHome(role));
      return;
    }

    // Blokir route root yang terbatas role.
    if (seg0 && ROLE_ONLY[seg0] && role && !ROLE_ONLY[seg0].includes(role)) {
      router.replace(roleHome(role));
    }
  }, [loading, session, role, segments, router]);

  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
