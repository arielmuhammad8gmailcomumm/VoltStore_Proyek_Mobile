import { ROLE_GROUPS, isRoleGroup, roleGroup, roleHome } from '@/features/auth/nav';

describe('nav — routing berbasis role', () => {
  it('roleHome mengarahkan tiap role ke berandanya', () => {
    expect(roleHome('owner')).toBe('/owner');
    expect(roleHome('cashier')).toBe('/cashier');
    expect(roleHome('warehouse')).toBe('/warehouse');
  });

  it('roleHome mengarahkan role null/undefined ke /login', () => {
    expect(roleHome(null)).toBe('/login');
    expect(roleHome(undefined)).toBe('/login');
  });

  it('roleGroup mengembalikan nama grup hanya untuk role valid', () => {
    expect(roleGroup('owner')).toBe('owner');
    expect(roleGroup('cashier')).toBe('cashier');
    expect(roleGroup('warehouse')).toBe('warehouse');
    expect(roleGroup(null)).toBeNull();
  });

  it('ROLE_GROUPS berisi tiga grup role', () => {
    expect([...ROLE_GROUPS]).toEqual(['owner', 'cashier', 'warehouse']);
  });

  it('isRoleGroup mendeteksi segmen route role', () => {
    expect(isRoleGroup('owner')).toBe(true);
    expect(isRoleGroup('warehouse')).toBe(true);
    expect(isRoleGroup('login')).toBe(false);
    expect(isRoleGroup(undefined)).toBe(false);
  });
});
