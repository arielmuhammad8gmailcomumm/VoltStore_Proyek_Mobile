import { supabase } from '@/lib/supabase';
import type {
  CancellationRequest,
  CorrectionType,
  Profile,
  Product,
  Sale,
  StockCorrectionRequest,
} from '@/types';
import { callRpc, checkError } from './_helpers';

export interface CancellationRequestView extends CancellationRequest {
  sale: Pick<Sale, 'id' | 'total' | 'created_at'> | null;
  requester: Pick<Profile, 'id' | 'full_name'> | null;
}

export interface CorrectionRequestView extends StockCorrectionRequest {
  product: Pick<Product, 'id' | 'name' | 'unit'> | null;
  requester: Pick<Profile, 'id' | 'full_name'> | null;
}

export const approvalService = {
  async listCancellationRequests(): Promise<CancellationRequestView[]> {
    const { data, error } = await supabase
      .from('cancellation_requests')
      .select(
        '*, sale:sales(id, total, created_at), requester:profiles!cancellation_requests_requested_by_fkey(id, full_name)'
      )
      .order('created_at', { ascending: false });
    checkError(error);
    return (data ?? []) as unknown as CancellationRequestView[];
  },

  async listCorrectionRequests(): Promise<CorrectionRequestView[]> {
    const { data, error } = await supabase
      .from('stock_correction_requests')
      .select(
        '*, product:products(id, name, unit), requester:profiles!stock_correction_requests_requested_by_fkey(id, full_name)'
      )
      .order('created_at', { ascending: false });
    checkError(error);
    return (data ?? []) as unknown as CorrectionRequestView[];
  },

  async reviewCancellation(requestId: string, approve: boolean, note?: string): Promise<void> {
    await callRpc('review_cancellation', {
      p_request_id: requestId,
      p_approve: approve,
      p_note: note ?? null,
    });
  },

  async reviewStockCorrection(requestId: string, approve: boolean, note?: string): Promise<void> {
    await callRpc('review_stock_correction', {
      p_request_id: requestId,
      p_approve: approve,
      p_note: note ?? null,
    });
  },

  async requestStockCorrection(
    productId: string,
    correctionType: CorrectionType,
    quantity: number,
    reason: string
  ): Promise<string> {
    const id = await callRpc('request_stock_correction', {
      p_product_id: productId,
      p_correction_type: correctionType,
      p_quantity: quantity,
      p_reason: reason,
    });
    return String(id);
  },
};
