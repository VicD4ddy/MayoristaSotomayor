export type ModuleId = 'inventory' | 'invoicing' | 'invoices_history' | 'receiving' | 'cxc' | 'commissions' | 'analytics' | 'clients';

export interface WholesaleProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  categorySection?: string;
  supplier: string;
  supplierLogo?: string;
  supplierColor: string;
  stock: number;
  minStock: number;
  cost: number;
  price: number;
  location: string;
  iconBg: string;
  description?: string;
  imageUrl?: string;
  imageUrls?: string[];
  fitment?: any[];
  // Campos Mayoristas y Detal (Cotizador)
  isWholesale?: boolean;
  wholesaleStock?: number;
  wholesaleCost?: number;
  wholesalePrice?: number;
  retailStock?: number;
  retailCost?: number;
  retailPrice?: number;
  isRetailActive?: boolean;
}
export type Product = WholesaleProduct;

export interface WholesaleSeller {
  id: string;
  name: string;
  zone: string;
  commissionRate?: number;
  bonusRate: number;
  phone: string;
  avatar: string;
  cedula?: string;
  isActive?: boolean;
  isDeleted?: boolean;
  createdAt?: string;
}
export type Seller = WholesaleSeller;

export interface WholesaleClient {
  id: string;
  name: string;
  rif: string;
  city: string;
  address?: string;
  phone?: string;
  email?: string;
  tier?: string;
  sellerId?: string;
  discount: number;
  creditLimit?: number;
  creditDays?: number;
  isDeleted?: boolean;
}
export type Client = WholesaleClient;

export interface WholesaleInvoiceLine {
  productId: string;
  name: string;
  sku: string;
  qty: number;
  price: number;
  isPendingWholesaleActivation?: boolean;
  assignedWholesaleCost?: number;
  initialWholesaleStock?: number;
}
export type InvoiceLine = WholesaleInvoiceLine;

export interface WholesalePaymentInstallment {
  id: string;
  date: string;
  amountUsd: number;
  amountVed: number;
  bcvRate: number;
  method: 'Divisas Efectivo' | 'Zelle' | 'Pago Móvil BCV' | 'Transferencia Bancaria';
  reference: string;
  notes?: string;
  registeredBy: string;
}
export type PaymentInstallment = WholesalePaymentInstallment;

export interface WholesaleInvoice {
  id: string;
  clientId?: string;
  date: string;
  dueDate?: string;
  clientName: string;
  clientRif: string;
  clientCity?: string;
  clientAddress?: string;
  clientPhone?: string;
  sellerId: string;
  sellerName: string;
  paymentCondition: string;
  documentType?: string;
  status: 'Cobrada' | 'Pendiente' | 'Parcial' | 'Vencida' | 'Borrador';
  subtotalUsd: number;
  discountUsd: number;
  taxUsd: number;
  totalUsd: number;
  amountPaidUsd?: number;
  balancePendingUsd?: number;
  payments?: WholesalePaymentInstallment[];
  commissionRate: number;
  commissionUsd: number;
  commissionPaid?: boolean;
  commissionPaidAt?: string;
  itemsCount: number;
  lines?: WholesaleInvoiceLine[];
}
export type Invoice = WholesaleInvoice;


export interface WholesaleReceiptItem {
  productId: string;
  sku: string;
  name: string;
  brand: string;
  brandLogo?: string;
  qtyToEnter: number;
  unitCost: number;
  newPrice: number;
}
export type ReceiptItem = WholesaleReceiptItem;

export interface WholesaleReceipt {
  id: string;
  date: string;
  supplier: string;
  invoiceRef: string;
  totalUnits: number;
  totalCostUsd: number;
  receivedBy: string;
  items?: WholesaleReceiptItem[];
}
export type Receipt = WholesaleReceipt;

export interface WholesaleStockHistoryItem {
  id: number | string;
  date: string;
  sku: string;
  product: string;
  type: string;
  qty: string | number;
  user: string;
}
export type StockHistoryItem = WholesaleStockHistoryItem;


export type ThemeId =
  | 'deep-cobalt'
  | 'emerald-stealth'
  | 'midnight-amber'
  | 'warm-stone'
  | 'nordic-ice'
  | 'pure-alabaster'
  | 'accountant-green'
  | 'classic-obsidian';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  tagline: string;
  badge: string;
  isDark: boolean;
  emoji: string;
  colors: {
    canvas: string;
    surface: string;
    header: string;
    primary: string;
    accent?: string;
    border: string;
    text: string;
  };
  features: string[];
}

export interface InvoiceTotals {
  subtotal: number;
  discount: number;
  taxable: number;
  tax: number;
  totalUsd: number;
  totalBs: number;
  sellerCommissionUsd: number;
}

export interface NewPartForm {
  name: string;
  sku: string;
  category: string;
  supplier: string;
  stock: number;
  minStock: number;
  cost: number;
  price: number;
}

export interface NewProductInvoiceForm {
  sku: string;
  name: string;
  category: string;
  supplier: string;
  cost: string;
  price: string;
  wholesaleStock: string;
  quantityToInvoice: string;
}

export interface AnalyticsData {
  filteredInvoices: Invoice[];
  totalBilledUsd: number;
  totalBilledBs: number;
  totalCostUsd: number;
  totalGrossProfitUsd: number;
  grossMarginPct: number;
  avgTicketUsd: number;
  totalUnitsSold: number;
  totalCommissionsUsd: number;
  totalCollectedUsd: number;
  totalPendingUsd: number;
  totalOverdueUsd: number;
  inventoryValCost: number;
  inventoryValSale: number;
  totalWholesaleUnits: number;
  wholesaleActiveCount: number;
  topProducts: Array<{ sku: string; name: string; category: string; units: number; revenue: number; cost: number; profit: number }>;
  maxUnitsSold: number;
  categorySales: Array<{ name: string; amount: number; percentage: number; color: string }>;
  sellersRanking: Array<{ id: string; name: string; invoicesCount: number; totalUsd: number; commissionUsd: number; paidUsd: number; pendingUsd: number }>;
  maxSellerSales: number;
  topClients: Array<{ name: string; rif: string; invoicesCount: number; totalUsd: number }>;
  dailyTrend: Array<{ date: string; amount: number; label: string }>;
  maxDailyAmount: number;
}
