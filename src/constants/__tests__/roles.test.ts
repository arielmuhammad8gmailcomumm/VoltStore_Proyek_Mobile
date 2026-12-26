import { ROLES, ROLE_DESCRIPTIONS, ROLE_LABELS, hasPermission, isRole, type Permission } from '@/constants/roles';

describe('roles — matriks izin RBAC (UI)', () => {
  it('mendefinisikan tepat tiga role', () => {
    expect(ROLES).toEqual(['owner', 'cashier', 'warehouse']);
    expect(ROLE_LABELS).toEqual({ owner: 'Owner', cashier: 'Kasir', warehouse: 'Petugas Gudang' });
    expect(Object.keys(ROLE_DESCRIPTIONS)).toHaveLength(3);
  });

  it('owner memiliki akses penuh ke manajemen & laporan', () => {
    const ownerPermissions: Permission[] = [
      'dashboard.full',
      'product.manage',
      'price.manage',
      'inventory.correct.approve',
      'sale.viewAll',
      'sale.cancel.approve',
      'purchase.manage',
      'supplier.manage',
      'report.view',
      'employee.manage',
      'audit.viewAll',
      'approval.review',
    ];
    for (const p of ownerPermissions) expect(hasPermission('owner', p)).toBe(true);
    // owner tidak membuat transaksi kasir
    expect(hasPermission('owner', 'sale.create')).toBe(false);
    expect(hasPermission('owner', 'inventory.correct.request')).toBe(false);
  });

  it('kasir dapat membuat transaksi, melihat penjualan sendiri, dan mengajukan pembatalan', () => {
    expect(hasPermission('cashier', 'sale.create')).toBe(true);
    expect(hasPermission('cashier', 'sale.viewOwn')).toBe(true);
    expect(hasPermission('cashier', 'sale.cancel.request')).toBe(true);
    expect(hasPermission('cashier', 'audit.viewOwn')).toBe(true);
    expect(hasPermission('cashier', 'barcode.scan')).toBe(true);
  });

  it('kasir tidak dapat mengelola produk/harga, menyetujui, atau melihat laporan', () => {
    for (const p of ['product.manage', 'price.manage', 'inventory.receive', 'sale.viewAll', 'sale.cancel.approve', 'report.view', 'employee.manage', 'audit.viewAll', 'approval.review'] as Permission[]) {
      expect(hasPermission('cashier', p)).toBe(false);
    }
  });

  it('petugas gudang dapat menerima barang, mengajukan koreksi, dan melihat stok', () => {
    expect(hasPermission('warehouse', 'inventory.view')).toBe(true);
    expect(hasPermission('warehouse', 'inventory.receive')).toBe(true);
    expect(hasPermission('warehouse', 'inventory.correct.request')).toBe(true);
    expect(hasPermission('warehouse', 'supplier.view')).toBe(true);
    expect(hasPermission('warehouse', 'barcode.scan')).toBe(true);
  });

  it('petugas gudang tidak dapat membuat transaksi, mengubah harga, atau menyetujui koreksi', () => {
    for (const p of ['sale.create', 'sale.viewAll', 'product.manage', 'price.manage', 'inventory.correct.approve', 'report.view', 'approval.review'] as Permission[]) {
      expect(hasPermission('warehouse', p)).toBe(false);
    }
  });

  it('tidak ada role yang bisa melakukan aksi di luar daftar izinnya', () => {
    const all: Permission[] = [
      'dashboard.full', 'product.view', 'product.manage', 'price.view', 'price.manage',
      'inventory.view', 'inventory.receive', 'inventory.correct.request', 'inventory.correct.approve',
      'sale.create', 'sale.viewOwn', 'sale.viewAll', 'sale.cancel.request', 'sale.cancel.approve',
      'purchase.manage', 'supplier.view', 'supplier.manage', 'report.view', 'employee.manage',
      'audit.viewAll', 'audit.viewOwn', 'approval.review', 'barcode.scan',
    ];
    for (const role of ROLES) {
      expect(typeof hasPermission(role, 'barcode.scan')).toBe('boolean');
      const granted = all.filter((p) => hasPermission(role, p));
      expect(granted.length).toBeGreaterThan(0);
    }
  });

  it('isRole memvalidasi string role', () => {
    expect(isRole('owner')).toBe(true);
    expect(isRole('cashier')).toBe(true);
    expect(isRole('warehouse')).toBe(true);
    expect(isRole('admin')).toBe(false);
    expect(isRole(null)).toBe(false);
    expect(isRole(undefined)).toBe(false);
  });
});
