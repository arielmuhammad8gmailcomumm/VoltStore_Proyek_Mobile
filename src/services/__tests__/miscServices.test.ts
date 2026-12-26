import { supabase } from '@/lib/supabase';
import { auditService } from '@/services/auditService';
import { employeeService } from '@/services/employeeService';
import { inventoryService } from '@/services/inventoryService';
import { notificationService } from '@/services/notificationService';
import { purchaseService } from '@/services/purchaseService';
import { supplierService } from '@/services/supplierService';

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn(), rpc: jest.fn() },
}));

const fromMock = supabase.from as unknown as jest.Mock;
const rpcMock = supabase.rpc as unknown as jest.Mock;

function query(result: { data?: unknown; error?: unknown; count?: number | null }) {
  const q: Record<string, jest.Mock> & { then?: unknown } = {};
  for (const m of ['select', 'eq', 'order', 'limit', 'insert', 'update', 'delete', 'maybeSingle', 'single']) q[m] = jest.fn(() => q);
  (q as { then: unknown }).then = (resolve: (v: unknown) => void, reject: (e: unknown) => void) =>
    Promise.resolve(result).then(resolve, reject);
  return q;
}

describe('inventoryService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('adjustStock memanggil RPC adjust_stock dengan note null default', async () => {
    rpcMock.mockResolvedValue({ data: null, error: null });
    await inventoryService.adjustStock('p1', 12);
    expect(rpcMock).toHaveBeenCalledWith('adjust_stock', {
      p_product_id: 'p1',
      p_actual_quantity: 12,
      p_note: null,
    });
  });

  it('listStockMovements memfilter product_id bila diberikan', async () => {
    const q = query({ data: [{ id: 'm1' }], error: null });
    fromMock.mockReturnValue(q);
    await expect(inventoryService.listStockMovements('p1')).resolves.toEqual([{ id: 'm1' }]);
    expect(q.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(q.limit).toHaveBeenCalledWith(200);
    expect(q.eq).toHaveBeenCalledWith('product_id', 'p1');
  });
});

describe('purchaseService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('createPurchase membuat header, item, lalu menghitung total', async () => {
    const insertHeader = query({ data: { id: 'pur-1' }, error: null });
    const insertItems = query({ error: null });
    const updateTotal = query({ error: null });
    fromMock.mockReturnValueOnce(insertHeader).mockReturnValueOnce(insertItems).mockReturnValueOnce(updateTotal);

    const id = await purchaseService.createPurchase({
      supplier_id: 'sup-1',
      invoice_number: 'INV-1',
      items: [
        { product_id: 'p1', quantity: 2, cost_price: 5000 },
        { product_id: 'p2', quantity: 3, cost_price: 10000 },
      ],
    });

    expect(id).toBe('pur-1');
    expect(insertHeader.insert).toHaveBeenCalledWith({
      supplier_id: 'sup-1',
      invoice_number: 'INV-1',
      note: null,
      status: 'pending',
      total: 0,
    });
    expect(insertItems.insert).toHaveBeenCalledWith([
      { purchase_id: 'pur-1', product_id: 'p1', quantity: 2, cost_price: 5000, subtotal: 10000 },
      { purchase_id: 'pur-1', product_id: 'p2', quantity: 3, cost_price: 10000, subtotal: 30000 },
    ]);
    expect(updateTotal.update).toHaveBeenCalledWith({ total: 40000 });
    expect(updateTotal.eq).toHaveBeenCalledWith('id', 'pur-1');
  });

  it('getPurchase mengembalikan null bila tidak ada', async () => {
    fromMock.mockReturnValueOnce(query({ data: null, error: null }));
    await expect(purchaseService.getPurchase('x')).resolves.toBeNull();
  });

  it('getPurchase menggabungkan supplier dan items', async () => {
    fromMock
      .mockReturnValueOnce(query({ data: { id: 'pur-1', supplier: { id: 's1', name: 'Toko' } }, error: null }))
      .mockReturnValueOnce(query({ data: [{ id: 'it1' }], error: null }));
    const detail = await purchaseService.getPurchase('pur-1');
    expect(detail).toEqual({ id: 'pur-1', supplier: { id: 's1', name: 'Toko' }, items: [{ id: 'it1' }] });
  });

  it('listPurchases & receivePurchase', async () => {
    fromMock.mockReturnValueOnce(query({ data: [{ id: 'pur-1' }], error: null }));
    await expect(purchaseService.listPurchases()).resolves.toEqual([{ id: 'pur-1' }]);

    rpcMock.mockResolvedValue({ data: null, error: null });
    await purchaseService.receivePurchase('pur-1');
    expect(rpcMock).toHaveBeenCalledWith('receive_purchase', { p_purchase_id: 'pur-1' });
  });
});

describe('notificationService, auditService, employeeService, supplierService', () => {
  beforeEach(() => jest.clearAllMocks());

  it('notificationService.unreadCount mengembalikan count atau 0', async () => {
    fromMock.mockReturnValueOnce(query({ count: 4, error: null }));
    await expect(notificationService.unreadCount()).resolves.toBe(4);
    fromMock.mockReturnValueOnce(query({ count: null, error: null }));
    await expect(notificationService.unreadCount()).resolves.toBe(0);
  });

  it('notificationService.markAllRead & markRead', async () => {
    const q = query({ error: null });
    fromMock.mockReturnValueOnce(q);
    await notificationService.markAllRead();
    expect(q.update).toHaveBeenCalledWith({ is_read: true });
    expect(q.eq).toHaveBeenCalledWith('is_read', false);

    const q2 = query({ error: null });
    fromMock.mockReturnValueOnce(q2);
    await notificationService.markRead('n1');
    expect(q2.eq).toHaveBeenCalledWith('id', 'n1');
  });

  it('notificationService.listNotifications membatasi 100 terbaru', async () => {
    const q = query({ data: [{ id: 'n1' }], error: null });
    fromMock.mockReturnValueOnce(q);
    await expect(notificationService.listNotifications()).resolves.toEqual([{ id: 'n1' }]);
    expect(q.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(q.limit).toHaveBeenCalledWith(100);
  });

  it('auditService.listAuditLogs mengambil log + profil user', async () => {
    const q = query({ data: [{ id: 'a1' }], error: null });
    fromMock.mockReturnValueOnce(q);
    await expect(auditService.listAuditLogs(20)).resolves.toEqual([{ id: 'a1' }]);
    const selectArg = q.select.mock.calls[0][0] as string;
    expect(selectArg).not.toContain('*');
    expect(selectArg).toContain('user:profiles(id, full_name)');
    expect(q.limit).toHaveBeenCalledWith(20);
  });

  it('employeeService memperbarui role & data karyawan', async () => {
    const q1 = query({ error: null });
    fromMock.mockReturnValueOnce(q1);
    await employeeService.updateRole('u1', 'warehouse');
    expect(q1.update).toHaveBeenCalledWith({ role: 'warehouse' });
    expect(q1.eq).toHaveBeenCalledWith('id', 'u1');

    const q2 = query({ data: [{ id: 'u1' }], error: null });
    fromMock.mockReturnValueOnce(q2);
    await expect(employeeService.listEmployees()).resolves.toEqual([{ id: 'u1' }]);
    expect(q2.order).toHaveBeenCalledWith('role');
    expect(q2.order).toHaveBeenCalledWith('full_name');
  });

  it('supplierService CRUD dasar', async () => {
    const q = query({ data: { id: 'sup-1', name: 'Toko' }, error: null });
    fromMock.mockReturnValueOnce(q);
    await expect(supplierService.createSupplier({ name: 'Toko' })).resolves.toEqual({ id: 'sup-1', name: 'Toko' });
    expect(q.insert).toHaveBeenCalledWith({ name: 'Toko' });

    const q2 = query({ error: null });
    fromMock.mockReturnValueOnce(q2);
    await supplierService.deleteSupplier('sup-1');
    expect(q2.delete).toHaveBeenCalled();
    expect(q2.eq).toHaveBeenCalledWith('id', 'sup-1');
  });
});
