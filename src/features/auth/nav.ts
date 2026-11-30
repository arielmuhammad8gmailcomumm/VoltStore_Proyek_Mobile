import type { Role } from '@/types';

export const ROLE_GROUPS = ['owner', 'cashier', 'warehouse'] as const;
export const PUBLIC_PATHS = ['login', 'register'];

export type RoleHome = '/owner' | '/cashier' | '/warehouse' | '/login';

/** Tujuan beranda berdasarkan role. */
export function roleHome(role: Role | null | undefined): RoleHome {
  switch (role) {
    case 'owner':
      return '/owner';
    case 'cashier':
      return '/cashier';
    case 'warehouse':
      return '/warehouse';
    default:
      return '/login';
  }
}

/** Nama grup route milik role (dipakai guard navigasi). */
export function roleGroup(role: Role | null | undefined): (typeof ROLE_GROUPS)[number] | null {
  switch (role) {
    case 'owner':
      return 'owner';
    case 'cashier':
      return 'cashier';
    case 'warehouse':
      return 'warehouse';
    default:
      return null;
  }
}

export function isRoleGroup(segment: string | undefined): boolean {
  return segment != null && (ROLE_GROUPS as readonly string[]).includes(segment);
}
