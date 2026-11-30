/**
 * Tipe Database untuk generic client Supabase.
 * Memberi inferensi tipe pada seluruh query `.from('...')` dan `.rpc(...)`.
 * Relationships sengaja dibiarkan kosong; hasil join ditipe secara eksplisit
 * lewat tipe gabungan pada types/database.ts.
 */

import type {
  AppNotification,
  ApprovalRecord,
  AuditLog,
  CancellationRequest,
  Category,
  Json,
  Product,
  Profile,
  Purchase,
  PurchaseItem,
  Sale,
  SaleItem,
  StockCorrectionRequest,
  StockMovement,
  Supplier,
} from './database';

type Row<T> = T;
type Insert<T> = T;
type Update<T> = T;

export interface Database {
  public: {
    Tables: {
      profiles: { Row: Row<Profile>; Insert: Insert<Profile>; Update: Update<Partial<Profile>>; Relationships: [] };
      categories: { Row: Row<Category>; Insert: Insert<Category>; Update: Update<Partial<Category>>; Relationships: [] };
      products: { Row: Row<Product>; Insert: Insert<Product>; Update: Update<Partial<Product>>; Relationships: [] };
      suppliers: { Row: Row<Supplier>; Insert: Insert<Supplier>; Update: Update<Partial<Supplier>>; Relationships: [] };
      stock_movements: { Row: Row<StockMovement>; Insert: Insert<StockMovement>; Update: Update<Partial<StockMovement>>; Relationships: [] };
      purchases: { Row: Row<Purchase>; Insert: Insert<Purchase>; Update: Update<Partial<Purchase>>; Relationships: [] };
      purchase_items: { Row: Row<PurchaseItem>; Insert: Insert<PurchaseItem>; Update: Update<Partial<PurchaseItem>>; Relationships: [] };
      sales: { Row: Row<Sale>; Insert: Insert<Sale>; Update: Update<Partial<Sale>>; Relationships: [] };
      sale_items: { Row: Row<SaleItem>; Insert: Insert<SaleItem>; Update: Update<Partial<SaleItem>>; Relationships: [] };
      cancellation_requests: { Row: Row<CancellationRequest>; Insert: Insert<CancellationRequest>; Update: Update<Partial<CancellationRequest>>; Relationships: [] };
      stock_correction_requests: { Row: Row<StockCorrectionRequest>; Insert: Insert<StockCorrectionRequest>; Update: Update<Partial<StockCorrectionRequest>>; Relationships: [] };
      approval_records: { Row: Row<ApprovalRecord>; Insert: Insert<ApprovalRecord>; Update: Update<Partial<ApprovalRecord>>; Relationships: [] };
      audit_logs: { Row: Row<AuditLog>; Insert: Insert<AuditLog>; Update: Update<Partial<AuditLog>>; Relationships: [] };
      notifications: { Row: Row<AppNotification>; Insert: Insert<AppNotification>; Update: Update<Partial<AppNotification>>; Relationships: [] };
    };
    Views: Record<string, never>;
    Functions: {
      complete_sale: { Args: { p_items: Json; p_payment_method: string; p_customer_name?: string | null; p_discount?: number | null }; Returns: Json };
      receive_purchase: { Args: { p_purchase_id: string }; Returns: undefined };
      request_cancellation: { Args: { p_sale_id: string; p_reason: string }; Returns: undefined };
      review_cancellation: { Args: { p_request_id: string; p_approve: boolean; p_note?: string | null }; Returns: undefined };
      request_stock_correction: { Args: { p_product_id: string; p_correction_type: string; p_quantity: number; p_reason: string }; Returns: undefined };
      review_stock_correction: { Args: { p_request_id: string; p_approve: boolean; p_note?: string | null }; Returns: undefined };
      adjust_stock: { Args: { p_product_id: string; p_quantity: number; p_note?: string | null }; Returns: undefined };
    };
    Enums: {
      user_role: 'owner' | 'cashier' | 'warehouse';
      stock_movement_type: 'initial' | 'in' | 'out' | 'adjustment' | 'opname';
      purchase_status: 'pending' | 'received' | 'cancelled';
      sale_status: 'completed' | 'cancelled';
      payment_method: 'cash' | 'qris' | 'transfer' | 'debit';
      request_status: 'pending' | 'approved' | 'rejected';
      correction_type: 'increase' | 'decrease';
      approval_action: 'approved' | 'rejected';
      notification_type: 'stock_low' | 'approval' | 'general';
    };
    CompositeTypes: Record<string, never>;
  };
}
