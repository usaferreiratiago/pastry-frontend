export type StoreState = {
  locale: string;
  orders: unknown[];
};

const initialState: StoreState = {
  locale: "en",
  orders: [],
};

let currentState: StoreState = { ...initialState };
const listeners = new Set<() => void>();

export function getState(): StoreState {
  return currentState;
}

export function hasSample(): boolean {
  return currentState.orders.length > 0;
}

export function useStore<T = StoreState>(selector?: (state: StoreState) => T): T {
  return (selector ? selector(currentState) : currentState) as T;
}

export const actions = {
  setLocale(locale: string) {
    currentState = { ...currentState, locale };
    listeners.forEach((fn) => fn());
  },
  reset() {
    currentState = { ...initialState };
    listeners.forEach((fn) => fn());
  },
};

export async function hydrateStore(): Promise<void> {}
