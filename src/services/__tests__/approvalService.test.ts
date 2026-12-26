import { supabase } from '@/lib/supabase';
import { approvalService } from '@/services/approvalService';

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn(), rpc: jest.fn() },
}));

const fromMock = supabase.from as unknown as jest.Mock;
const rpcMock = supabase.rpc as unknown as jest.Mock;

function query(result: { data?: unknown; error?: unknown }) {
  const q: Record<string, jest.Mock> & { then?: unknown } = {};
  for (const m of ['select', 'eq', 'order', 'limit', 'maybeSingle', 'single']) q[m] = jest.fn(() => q);
  (q as { then: unknown }).then = (resolve: (v: unknown) => void, reject: (e: unknown) => void) =>
    Promise.resolve(result).then(resolve, reject);
  return q;
}

describe('approvalService', () => {
  beforeEach(() => {
    fromMock.mockReset();
    rpcMock.mockReset();
  });

  it('listCancellationRequests memakai embed FK eksplisit untuk requester (regresi bug Tahap 2)', async () => {
    const q = query({ data: [{ id: 'r1' }], error: null });
    fromMock.mockReturnValue(q);
    const rows = await approvalService.listCancellationRequests();
    expect(rows).toEqual([{ id: 'r1' }]);
    expect(fromMock).toHaveBeenCalledWith('cancellation_requests');
    const selectArg = q.select.mock.calls[0][0] as string;
    expect(selectArg).toContain('requester:profiles!cancellation_requests_requested_by_fkey(id, full_name)');
    expect(selectArg).toContain('sale:sales(id, total, created_at)');
    expect(q.order).toHaveBeenCalledWith('created_at', { ascending: false });
  });

  it('listCorrectionRequests memakai embed FK eksplisit untuk requester', async () => {
    const q = query({ data: [], error: null });
    fromMock.mockReturnValue(q);
    await approvalService.listCorrectionRequests();
    expect(fromMock).toHaveBeenCalledWith('stock_correction_requests');
    const selectArg = q.select.mock.calls[0][0] as string;
    expect(selectArg).toContain('requester:profiles!stock_correction_requests_requested_by_fkey(id, full_name)');
    expect(selectArg).toContain('product:products(id, name, unit)');
  });

  it('listCancellationRequests memetakan error', async () => {
    fromMock.mockReturnValue(query({ data: null, error: { message: 'FORBIDDEN: akses ditolak' } }));
    await expect(approvalService.listCancellationRequests()).rejects.toThrow('akses ditolak');
  });

  it('reviewCancellation memanggil RPC dengan p_note null secara default', async () => {
    rpcMock.mockResolvedValue({ data: null, error: null });
    await approvalService.reviewCancellation('req-1', true);
    expect(rpcMock).toHaveBeenCalledWith('review_cancellation', {
      p_request_id: 'req-1',
      p_approve: true,
      p_note: null,
    });
  });

  it('reviewCancellation meneruskan catatan penolakan', async () => {
    rpcMock.mockResolvedValue({ data: null, error: null });
    await approvalService.reviewCancellation('req-2', false, 'Stok sudah sesuai');
    expect(rpcMock).toHaveBeenCalledWith('review_cancellation', {
      p_request_id: 'req-2',
      p_approve: false,
      p_note: 'Stok sudah sesuai',
    });
  });

  it('reviewStockCorrection memanggil RPC review_stock_correction', async () => {
    rpcMock.mockResolvedValue({ data: null, error: null });
    await approvalService.reviewStockCorrection('req-3', true, 'OK');
    expect(rpcMock).toHaveBeenCalledWith('review_stock_correction', {
      p_request_id: 'req-3',
      p_approve: true,
      p_note: 'OK',
    });
  });

  it('reviewStockCorrection memetakan error FORBIDDEN', async () => {
    rpcMock.mockResolvedValue({ data: null, error: { message: 'FORBIDDEN: hanya owner yang dapat meninjau koreksi' } });
    await expect(approvalService.reviewStockCorrection('req-3', true)).rejects.toThrow('hanya owner yang dapat meninjau koreksi');
  });

  it('requestStockCorrection memanggil RPC & mengembalikan id string', async () => {
    rpcMock.mockResolvedValue({ data: 'corr-1', error: null });
    const id = await approvalService.requestStockCorrection('p1', 'increase', 5, 'Salah hitung');
    expect(id).toBe('corr-1');
    expect(rpcMock).toHaveBeenCalledWith('request_stock_correction', {
      p_product_id: 'p1',
      p_correction_type: 'increase',
      p_quantity: 5,
      p_reason: 'Salah hitung',
    });
  });
});
