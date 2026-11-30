/**
 * Role dan matriks izin VoltStore.
 * Role disimpan aman di database dan DIPAKSA melalui RLS pada sisi Supabase.
 * Pemetaan izin di sini HANYA untuk pengalaman UI (menyembunyikan menu),
 * bukan pengganti keamanan backend.
 */

export type Role = 'owner' | 'cashier' | 'warehouse';

export const ROLES: Role[] = ['owner', 'cashier', 'warehouse'];

export const ROLE_LABELS: Record<Role, string> = {
  owner: 'Owner',
  cashier: 'Kasir',
  warehouse: 'Petugas Gudang',
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  owner: 'Akses penuh: produk, harga, supplier, laporan, akun karyawan, approval, audit log.',
  cashier: 'Transaksi penjualan, pencarian produk, barcode, nota, dan riwayat transaksi sendiri.',
  warehouse: 'Stok, penerimaan barang, stock opname, dan pengajuan koreksi stok.',
};

export type Permission =
  | 'dashboard.full'
  | 'product.view'
  | 'product.manage'
  | 'price.view'
  | 'price.manage'
  | 'inventory.view'
  | 'inventory.receive'
  | 'inventory.correct.request'
  | 'inventory.correct.approve'
  | 'sale.create'
  | 'sale.viewOwn'
  | 'sale.viewAll'
  | 'sale.cancel.request'
  | 'sale.cancel.approve'
  | 'purchase.manage'
  | 'supplier.view'
  | 'supplier.manage'
  | 'report.view'
  | 'employee.manage'
  | 'audit.viewAll'
  | 'audit.viewOwn'
  | 'approval.review'
  | 'barcode.scan';

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: [
    'dashboard.full',
    'product.view',
    'product.manage',
    'price.view',
    'price.manage',
    'inventory.view',
    'inventory.receive',
    'inventory.correct.approve',
    'sale.viewAll',
    'sale.cancel.approve',
    'purchase.manage',
    'supplier.view',
    'supplier.manage',
    'report.view',
    'employee.manage',
    'audit.viewAll',
    'approval.review',
    'barcode.scan',
  ],
  cashier: [
    'product.view',
    'price.view',
    'inventory.view',
    'sale.create',
    'sale.viewOwn',
    'sale.cancel.request',
    'audit.viewOwn',
    'barcode.scan',
  ],
  warehouse: [
    'product.view',
    'inventory.view',
    'inventory.receive',
    'inventory.correct.request',
    'supplier.view',
    'audit.viewOwn',
    'barcode.scan',
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function isRole(value: string | null | undefined): value is Role {
  return value != null && ROLES.includes(value as Role);
}
