import { useSyncExternalStore } from "react";

/** A small observable value: read it with `use()` in components and `get()` elsewhere. */
export function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();
  const subscribe = (notify: () => void) => {
    listeners.add(notify);
    return () => {
      listeners.delete(notify);
    };
  };
  const get = () => state;
  return {
    get,
    set(next: T | ((current: T) => T)) {
      state = typeof next === "function" ? (next as (current: T) => T)(state) : next;
      for (const notify of listeners) notify();
    },
    subscribe,
    use: () => useSyncExternalStore(subscribe, get, get),
  };
}
