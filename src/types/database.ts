/**
 * Tipe database Supabase VoltStore (ditulis manual agar selaras dengan
 * skema pada supabase/migrations). Nama kolom memakai snake_case agar hasil
 * query Supabase langsung bertipe benar tanpa pemetaan tambahan.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Role = 'owner' | 'cashier' | 'warehouse';
export type StockMovementType = 'initial' | 'in' | 'out' | 'adjustment' | 'opname';
export type PurchaseStatus = 'pending' | 'received' | 'cancelled';
export type SaleStatus = 'completed' | 'cancelled';
export type PaymentMethod = 'cash' | 'qris' | 'transfer' | 'debit';
export type RequestStatus = 'pending' | 'approved' | 'rejected';
export type CorrectionType = 'increase' | 'decrease';
export type ApprovalAction = 'approved' | 'rejected';
export type NotificationType = 'stock_low' | 'approval' | 'general';

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  barcode: string | null;
  category_id: string | null;
  brand: string | null;
  specification: string | null;
  unit: string;
  cost_price: number;
  sale_price: number;
  min_stock: number;
  stock_quantity: number;
  is_active: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact_name: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
}

export interface StockMovement {
  id: string;
  product_id: string;
  movement_type: StockMovementType;
  quantity: number;
  reference_type: string | null;
  reference_id: string | null;
  note: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Purchase {
  id: string;
  supplier_id: string;
  invoice_number: string | null;
  status: PurchaseStatus;
  total: number;
  note: string | null;
  created_by: string | null;
  received_by: string | null;
  received_at: string | null;
  created_at: string;
}

export interface PurchaseItem {
  id: string;
  purchase_id: string;
  product_id: string;
  quantity: number;
  cost_price: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  cashier_id: string;
  customer_name: string | null;
  subtotal: number;
  discount: number;
  total: number;
  payment_method: PaymentMethod;
  status: SaleStatus;
  created_at: string;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface CancellationRequest {
  id: string;
  sale_id: string;
  requested_by: string;
  reason: string;
  status: RequestStatus;
  reviewed_by: string | null;
  review_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface StockCorrectionRequest {
  id: string;
  product_id: string;
  requested_by: string;
  correction_type: CorrectionType;
  quantity: number;
  reason: string;
  status: RequestStatus;
  reviewed_by: string | null;
  review_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export interface ApprovalRecord {
  id: string;
  request_type: string;
  request_id: string;
  action: ApprovalAction;
  decided_by: string;
  note: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  entity: string;
  entity_id: string | null;
  changes: Json | null;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Json | null;
  is_read: boolean;
  created_at: string;
}

/**
 * Tipe gabungan yang umum dipakai UI.
 */
export interface ProductWithCategory extends Product {
  category: Category | null;
}

export interface SaleItemWithProduct extends SaleItem {
  product: Product | null;
}

export interface PurchaseItemWithProduct extends PurchaseItem {
  product: Product | null;
}

export interface DashboardStats {
  total_revenue: number;
  total_transactions: number;
  low_stock_count: number;
  gross_profit: number;
}

export interface TopProduct {
  product_id: string;
  name: string;
  unit: string;
  total_qty: number;
  total_sales: number;
}

export interface SalesReportRow {
  date: string;
  revenue: number;
  transactions: number;
}
