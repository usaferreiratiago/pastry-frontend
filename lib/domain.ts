export type Category = string;
export type ImageKey = string;
export type PaymentMethod = string;
export type PriceChangeStatus = string;
export type PurchaseOrderStatus = string;

export interface DaySales {
  day: string;
  totalCents: number;
}

export interface SaleLine {
  id: string;
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface AttendanceEvent {
  id: string;
  type: string;
  timestamp: string;
}

export interface Punch {
  id: string;
  timestamp: string;
}

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return cents / 100;
}

export function startOfDay(date: Date = new Date()): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function orderTotal(lines: ReadonlyArray<SaleLine>): number {
  return lines.reduce((sum, line) => sum + line.quantity * line.unitPriceCents, 0);
}

export function countsAsSale(status: string): boolean {
  return status !== "cancelled" && status !== "void";
}
