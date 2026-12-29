import { fromCents, toCents, type AttendanceEvent, type Punch } from "../domain";
import type { HttpClient } from "./http";
import type { Backend, CartLocation, PriceChange, Product, PurchaseItem, PurchaseOrder, Supplier } from "./types";

type Decimal = string | number;

interface ProductDto { id: string; sku: string; name: string; unit: string; basePrice: Decimal; isApproved: boolean; isActive: boolean }
interface LocationDto { id: string; name: string; code: string; type: string; address: string | null; isActive: boolean }
interface SupplierDto {
  id: string; legalName: string; taxId: string; contactEmail: string; isVerified: boolean;
  catalogItems?: { id: string; name: string; unit: string; unitPrice: Decimal }[];
}
interface PurchaseOrderDto {
  id: string; locationId: string; supplierId: string; status: PurchaseOrder["status"]; total: Decimal; createdAt: string;
  items: unknown; supplier?: { legalName: string };
}
interface AttendanceDto { id: string; userId: string; locationId: string; eventType: AttendanceEvent; recordedAt: string }
interface PriceChangeDto { id: string; title: string; effectiveDate: string; status: PriceChange["status"]; payload: unknown }

const product = (dto: ProductDto): Product => ({
  id: dto.id, sku: dto.sku, name: dto.name, unit: dto.unit, priceCents: toCents(dto.basePrice), isApproved: dto.isApproved, isActive: dto.isActive,
});
const location = (dto: LocationDto): CartLocation => ({
  id: dto.id, name: dto.name, code: dto.code, type: dto.type, address: dto.address ?? null, isActive: dto.isActive,
});
const supplier = (dto: SupplierDto): Supplier => ({
  id: dto.id, legalName: dto.legalName, taxId: dto.taxId, contactEmail: dto.contactEmail, isVerified: dto.isVerified,
  catalog: (dto.catalogItems ?? []).map((item) => ({ id: item.id, name: item.name, unit: item.unit, unitCents: toCents(item.unitPrice) })),
});
const punch = (dto: AttendanceDto): Punch => ({
  id: dto.id, userId: dto.userId, locationId: dto.locationId, eventType: dto.eventType, recordedAt: new Date(dto.recordedAt).getTime(),
});

function purchaseItems(raw: unknown): PurchaseItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item: { catalogItemId?: string; name?: string; quantity?: Decimal; unitPrice?: Decimal }) => ({
    catalogItemId: item.catalogItemId,
    name: String(item.name ?? ""),
    quantity: Number(item.quantity ?? 0),
    unitCents: toCents(item.unitPrice),
  }));
}

function priceChange(dto: PriceChangeDto): PriceChange {
  const prices: Record<string, number> = {};
  if (dto.payload && typeof dto.payload === "object") {
    for (const [id, price] of Object.entries(dto.payload as Record<string, Decimal>)) prices[id] = toCents(price);
  }
  return { id: dto.id, title: dto.title, effectiveDate: new Date(dto.effectiveDate).getTime(), status: dto.status, prices };
}

/** The pastry-backend REST API (NestJS, prefix /api/v1) behind the app's Backend contract. */
export function createHttpBackend(http: HttpClient): Backend {
  return {
    async listProducts() {
      return (await http.get<ProductDto[]>("/catalog/products")).map(product);
    },
    async createProduct(input) {
      return product(
        await http.post<ProductDto>("/catalog/products", { sku: input.sku, name: input.name, unit: input.unit, basePrice: fromCents(input.priceCents) }),
      );
    },
    async approveProduct(id) {
      return product(await http.patch<ProductDto>(`/catalog/products/${encodeURIComponent(id)}/approve`));
    },
    async listLocations() {
      return (await http.get<{ items: LocationDto[] }>("/locations?page=1&limit=100")).items.map(location);
    },
    async createLocation(input) {
      return location(await http.post<LocationDto>("/locations", { name: input.name, code: input.code, type: "CART", ...(input.address ? { address: input.address } : null) }));
    },
    async openCashSession(locationId, openingCents) {
      const session = await http.post<{ id: string; openedAt: string }>("/pos/cash-sessions/open", { locationId, openingAmount: fromCents(openingCents) });
      return { id: session.id, openedAt: new Date(session.openedAt).getTime() };
    },
    async createSale(input) {
      await http.post("/pos/sales", {
        locationId: input.locationId,
        cashSessionId: input.cashSessionId,
        idempotencyKey: input.idempotencyKey,
        paymentMethod: input.paymentMethod,
        items: input.lines.map((line) => ({ productId: line.productId, quantity: line.qty, unitPrice: fromCents(line.unitCents) })),
      });
    },
    async listSuppliers() {
      return (await http.get<SupplierDto[]>("/suppliers")).map(supplier);
    },
    async createSupplier(input) {
      return supplier(await http.post<SupplierDto>("/suppliers", input));
    },
    async listPurchaseOrders() {
      return (await http.get<PurchaseOrderDto[]>("/suppliers/purchase-orders")).map((dto) => ({
        id: dto.id,
        locationId: dto.locationId,
        supplierId: dto.supplierId,
        supplierName: dto.supplier?.legalName ?? "",
        status: dto.status,
        totalCents: toCents(dto.total),
        items: purchaseItems(dto.items),
        createdAt: new Date(dto.createdAt).getTime(),
      }));
    },
    async createPurchaseOrder(input) {
      const total = input.items.reduce((sum, item) => sum + Math.round(item.unitCents * item.quantity), 0);
      await http.post("/suppliers/purchase-orders", {
        locationId: input.locationId,
        supplierId: input.supplierId,
        total: fromCents(total),
        items: input.items.map((item) => ({
          ...(item.catalogItemId ? { catalogItemId: item.catalogItemId } : null),
          name: item.name,
          quantity: item.quantity,
          unitPrice: fromCents(item.unitCents),
        })),
      });
    },
    async recordAttendance(locationId, eventType) {
      return punch(await http.post<AttendanceDto>("/workforce/attendance", { locationId, eventType }));
    },
    async listAttendance() {
      return (await http.get<AttendanceDto[]>("/workforce/attendance")).map(punch);
    },
    async createPriceChange(input) {
      const payload: Record<string, number> = {};
      for (const [id, cents] of Object.entries(input.prices)) payload[id] = fromCents(cents);
      return priceChange(
        await http.post<PriceChangeDto>("/catalog/price-changes", { title: input.title, effectiveDate: new Date(input.effectiveDate).toISOString(), payload }),
      );
    },
    async publishPriceChange(id) {
      return priceChange(await http.post<PriceChangeDto>(`/catalog/price-changes/${encodeURIComponent(id)}/publish`));
    },
  };
}
