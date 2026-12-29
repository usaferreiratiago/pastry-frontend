export type PaymentMethod = "PIX" | "CASH" | "CREDIT_CARD" | "DEBIT_CARD";
export const paymentMethods: PaymentMethod[] = ["PIX", "CASH", "CREDIT_CARD", "DEBIT_CARD"];

export type AttendanceEvent = "CLOCK_IN" | "BREAK_START" | "BREAK_END" | "CLOCK_OUT";
export type PurchaseOrderStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "DISPATCHED" | "DELIVERED" | "CANCELLED" | "DISPUTED";
export type PriceChangeStatus = "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "PUBLISHED" | "REJECTED";
export type SyncState = "pending" | "synced" | "failed";

export interface SaleLine {
  productId: string;
  /** Name and price are copied when the sale is made, so later price changes leave past sales alone. */
  name: string;
  unitCents: number;
  qty: number;
}

/** A sale as this phone knows it. `key` is the idempotency key, so sending it twice never charges twice. */
export interface LocalSale {
  key: string;
  sessionId: string;
  locationId: string;
  createdAt: number;
  method: PaymentMethod;
  lines: SaleLine[];
  totalCents: number;
  sync: SyncState;
}

export interface OpenSession {
  id: string;
  locationId: string;
  openedAt: number;
  openingCents: number;
}

export interface ClosedShift extends OpenSession {
  closedAt: number;
  salesCount: number;
  salesCents: number;
  expectedCashCents: number;
  countedCents: number;
}

export interface Punch {
  id: string;
  userId: string;
  locationId: string;
  eventType: AttendanceEvent;
  recordedAt: number;
}

/** Money from the server (a decimal, sent as text or number) into integer cents. */
export function toCents(value: string | number | null | undefined): number {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
}

/** Integer cents as the decimal the server stores. */
export function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

export function saleTotal(lines: readonly SaleLine[]): number {
  return lines.reduce((sum, line) => sum + line.unitCents * line.qty, 0);
}

export function itemCount(lines: readonly Pick<SaleLine, "qty">[]): number {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function sessionSales(sales: readonly LocalSale[], sessionId: string): LocalSale[] {
  return sales.filter((sale) => sale.sessionId === sessionId);
}

export function totalsByMethod(sales: readonly LocalSale[]): Record<PaymentMethod, number> {
  const totals: Record<PaymentMethod, number> = { PIX: 0, CASH: 0, CREDIT_CARD: 0, DEBIT_CARD: 0 };
  for (const sale of sales) totals[sale.method] += sale.totalCents;
  return totals;
}

/** What the cash drawer should hold: the opening amount plus cash sales. Card and PIX never reach the drawer. */
export function expectedCash(openingCents: number, sales: readonly LocalSale[]): number {
  return openingCents + totalsByMethod(sales).CASH;
}

/** Only products the franchise approved and kept active can be sold at a cart. */
export function canSell(product: { isApproved: boolean; isActive: boolean }): boolean {
  return product.isApproved && product.isActive;
}

/** The punches that make sense after the last one: nobody clocks out twice or ends a break they never began. */
export function nextPunches(last: AttendanceEvent | null): AttendanceEvent[] {
  if (last === "CLOCK_IN" || last === "BREAK_END") return ["BREAK_START", "CLOCK_OUT"];
  if (last === "BREAK_START") return ["BREAK_END"];
  return ["CLOCK_IN"];
}

/**
 * Reads a typed amount into cents. Takes a comma or a dot as the decimal mark, a currency sign and spaces:
 * "12,50", "R$ 12.5", "1.250,00" and "7" all work. Returns null when there is no amount.
 */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[^\d.,]/g, "");
  if (!/\d/.test(cleaned)) return null;
  const lastMark = Math.max(cleaned.lastIndexOf(","), cleaned.lastIndexOf("."));
  const decimals = lastMark >= 0 ? cleaned.length - lastMark - 1 : 0;
  // A last mark followed by one or two digits is the decimal mark; anything else groups thousands.
  const hasDecimals = lastMark >= 0 && decimals >= 1 && decimals <= 2;
  const whole = (hasDecimals ? cleaned.slice(0, lastMark) : cleaned).replace(/[.,]/g, "") || "0";
  const fraction = hasDecimals ? cleaned.slice(lastMark + 1).padEnd(2, "0") : "00";
  const cents = Number(whole) * 100 + Number(fraction);
  return Number.isFinite(cents) ? cents : null;
}

/** A price must be more than zero. */
export function parsePrice(text: string): number | null {
  const cents = parseAmount(text);
  return cents !== null && cents > 0 ? cents : null;
}

/**
 * The API root from what someone types: adds https, drops a trailing slash and any "/api/v1" they pasted.
 * Returns null for text that is not an address. Plain http is refused, since phones block it.
 */
export function normalizeBaseUrl(text: string): string | null {
  let value = text.trim();
  if (!value) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = `https://${value}`;
  if (!/^https:\/\//i.test(value)) return null;
  value = value.replace(/\/+$/, "").replace(/\/api\/v1$/i, "").replace(/\/+$/, "");
  return /^https:\/\/[^\s/]+\.[^\s/]+|^https:\/\/localhost/i.test(value) ? value : null;
}

export function startOfDay(time: number): number {
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export interface DaySales {
  dayStart: number;
  totalCents: number;
  count: number;
}

/** Sales for each of the last `days` days, oldest first, ending with the day of `now`. */
export function salesByDay(sales: readonly LocalSale[], days: number, now: number): DaySales[] {
  const today = new Date(startOfDay(now));
  const result: DaySales[] = [];
  for (let back = days - 1; back >= 0; back--) {
    const day = new Date(today);
    day.setDate(today.getDate() - back);
    result.push({ dayStart: day.getTime(), totalCents: 0, count: 0 });
  }
  const index = new Map(result.map((day, i) => [day.dayStart, i]));
  for (const sale of sales) {
    const slot = index.get(startOfDay(sale.createdAt));
    if (slot === undefined) continue;
    result[slot].totalCents += sale.totalCents;
    result[slot].count += 1;
  }
  return result;
}

export interface Seller {
  productId: string;
  name: string;
  qty: number;
  totalCents: number;
}

/** Products ranked by units sold since `since`. */
export function topSellers(sales: readonly LocalSale[], since: number, limit: number): Seller[] {
  const byProduct = new Map<string, Seller>();
  for (const sale of sales) {
    if (sale.createdAt < since) continue;
    for (const line of sale.lines) {
      const seller = byProduct.get(line.productId) ?? { productId: line.productId, name: line.name, qty: 0, totalCents: 0 };
      seller.qty += line.qty;
      seller.totalCents += line.unitCents * line.qty;
      byProduct.set(line.productId, seller);
    }
  }
  return [...byProduct.values()].sort((a, b) => b.qty - a.qty || b.totalCents - a.totalCents).slice(0, limit);
}

/** A short id that needs no crypto module, which the phone does not have. */
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 10)}`;
}
