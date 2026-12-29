import type { Order } from "./domain";

export type Locale = "en" | "pt" | "es" | string;
export type Currency = "USD" | "BRL" | "EUR" | "PLN" | string;

export type StoreState = {
  locale: Locale;
  currency: Currency;
  storeName: string;
  orders: Order[];
};

const initialState: StoreState = {
  locale: "en",
  currency: "USD",
  storeName: "Pastry Shop",
  orders: [],
};

let currentState: StoreState = {
  ...initialState,
  orders: [...initialState.orders],
};
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function getState(): StoreState {
  return currentState;
}

export function hasSample(state: StoreState = currentState): boolean {
  return state.orders.length > 0;
}

export function useStore<T = StoreState>(
  selector?: (state: StoreState) => T,
): T {
  return (selector ? selector(currentState) : currentState) as T;
}

export const actions = {
  setLocale(locale: Locale) {
    currentState = { ...currentState, locale };
    emit();
  },
  setCurrency(currency: Currency) {
    currentState = { ...currentState, currency };
    emit();
  },
  setStoreName(storeName: string) {
    currentState = { ...currentState, storeName };
    emit();
  },
  clearSample() {
    currentState = { ...currentState, orders: [] };
    emit();
  },
  replace(nextState: StoreState) {
    currentState = { ...nextState, orders: [...nextState.orders] };
    emit();
  },
  reset() {
    currentState = { ...initialState, orders: [...initialState.orders] };
    emit();
  },
};

export async function hydrateStore(): Promise<void> {}
