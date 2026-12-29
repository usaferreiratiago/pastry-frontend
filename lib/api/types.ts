import type { AttendanceEvent, PaymentMethod, PriceChangeStatus, Punch, PurchaseOrderStatus, SaleLine } from "../domain";

/** What the app needs from the pastry-backend API. Money is integer cents on this side of the wire. */

export interface Product {
  id: string;
  sku: string;
  name: string;
  unit: string;
  priceCents: number;
  isApproved: boolean;
  isActive: boolean;
}

export interface CartLocation {
  id: string;
  name: string;
  code: string;
  type: string;
  address: string | null;
  isActive: boolean;
}

export interface CatalogItem {
  id: string;
  name: string;
  unit: string;
  unitCents: number;
}

export interface Supplier {
  id: string;
  legalName: string;
  taxId: string;
  contactEmail: string;
  isVerified: boolean;
  catalog: CatalogItem[];
}

export interface PurchaseItem {
  catalogItemId?: string;
  name: string;
  quantity: number;
  unitCents: number;
}

export interface PurchaseOrder {
  id: string;
  locationId: string;
  supplierId: string;
  supplierName: string;
  status: PurchaseOrderStatus;
  totalCents: number;
  items: PurchaseItem[];
  createdAt: number;
}

export interface PriceChange {
  id: string;
  title: string;
  effectiveDate: number;
  status: PriceChangeStatus;
  /** Product id to its new price in cents. */
  prices: Record<string, number>;
}

export interface SaleInput {
  locationId: string;
  cashSessionId: string;
  idempotencyKey: string;
  paymentMethod: PaymentMethod;
  lines: SaleLine[];
}

export interface Backend {
  listProducts(): Promise<Product[]>;
  createProduct(input: { sku: string; name: string; unit: string; priceCents: number }): Promise<Product>;
  approveProduct(id: string): Promise<Product>;
  listLocations(): Promise<CartLocation[]>;
  createLocation(input: { name: string; code: string; address?: string }): Promise<CartLocation>;
  openCashSession(locationId: string, openingCents: number): Promise<{ id: string; openedAt: number }>;
  createSale(input: SaleInput): Promise<void>;
  listSuppliers(): Promise<Supplier[]>;
  createSupplier(input: { legalName: string; taxId: string; contactEmail: string }): Promise<Supplier>;
  listPurchaseOrders(): Promise<PurchaseOrder[]>;
  createPurchaseOrder(input: { locationId: string; supplierId: string; items: PurchaseItem[] }): Promise<void>;
  recordAttendance(locationId: string, eventType: AttendanceEvent): Promise<Punch>;
  /** Everyone's punches; only people allowed to review the time clock get them. */
  listAttendance(): Promise<Punch[]>;
  createPriceChange(input: { title: string; effectiveDate: number; prices: Record<string, number> }): Promise<PriceChange>;
  publishPriceChange(id: string): Promise<PriceChange>;
}
