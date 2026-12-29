import { requireOptionalNativeModule } from "expo";

import type { Tokens } from "./api/http";

const KEY = "pastry.tokens";

// The secure store is native code: an app shell built before it was added does not have it yet.
const available = requireOptionalNativeModule("ExpoSecureStore") != null;
type SecureStore = typeof import("expo-secure-store");
const store: SecureStore | null = available ? (require("expo-secure-store") as SecureStore) : null;

let memory: Tokens | null = null;

/** Session tokens, kept in the phone's secure storage; in memory only where that is missing. */
export async function loadTokens(): Promise<Tokens | null> {
  if (!store) return memory;
  try {
    const raw = await store.getItemAsync(KEY);
    return raw ? (JSON.parse(raw) as Tokens) : null;
  } catch {
    return null;
  }
}

export async function saveTokens(tokens: Tokens | null): Promise<void> {
  memory = tokens;
  if (!store) return;
  try {
    if (tokens) await store.setItemAsync(KEY, JSON.stringify(tokens));
    else await store.deleteItemAsync(KEY);
  } catch {
    // The session still works until the app closes.
  }
}
