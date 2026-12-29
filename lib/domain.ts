export type Decimal = number | string;
export type Category = string;
export type ImageKey = string;
export type PaymentMethod = string;
export type PriceChangeStatus = string;
export type PurchaseOrderStatus = string;
export type OrderStatus =
  | "new"
  | "frying"
  | "ready"
  | "completed"
  | "cancelled"
  | "void"
  | string;

export interface SaleLine {
  id?: string;
  productId: string;
  name?: string;
  qty: number;
  quantity?: number;
  unitCents: number;
  unitPriceCents?: number;
}

export interface Order {
  id: string;
  status: OrderStatus;
  createdAt: number;
  lines?: SaleLine[];
  totalCents?: number;
}

export interface DaySales {
  day?: string;
  dayStart: number;
  orders: number;
  totalCents: number;
}

export interface AttendanceEvent {
  id: string;
  type: string;
  timestamp: string;
}

export interface Punch {
  id: string;
  userId?: string;
  locationId?: string;
  eventType?: AttendanceEvent | string;
  recordedAt?: number;
  timestamp?: string;
}

export function toCents(amount: Decimal | undefined): number {
  if (amount === undefined) return 0;
  const numeric = typeof amount === "string" ? Number(amount) : amount;
  return Number.isFinite(numeric) ? Math.round(numeric * 100) : 0;
}

export function fromCents(cents: number): number {
  return cents / 100;
}

export function startOfDay(value: Date | number = new Date()): number {
  const next = new Date(value);
  next.setHours(0, 0, 0, 0);
  return next.getTime();
}

export function orderTotal(
  orderOrLines: Order | ReadonlyArray<SaleLine>,
): number {
  if (Array.isArray(orderOrLines)) {
    return orderOrLines.reduce(
      (sum, line) =>
        sum +
        (line.qty ?? line.quantity ?? 0) *
          (line.unitCents ?? line.unitPriceCents ?? 0),
      0,
    );
  }
  const order = orderOrLines as Order;
  if (typeof order.totalCents === "number") return order.totalCents;
  return (order.lines ?? []).reduce(
    (sum, line) =>
      sum +
      (line.qty ?? line.quantity ?? 0) *
        (line.unitCents ?? line.unitPriceCents ?? 0),
    0,
  );
}

export function countsAsSale(orderOrStatus: Order | string): boolean {
  const status =
    typeof orderOrStatus === "string" ? orderOrStatus : orderOrStatus.status;
  return status !== "cancelled" && status !== "void";
}
