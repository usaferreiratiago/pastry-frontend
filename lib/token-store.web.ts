import AsyncStorage from "@react-native-async-storage/async-storage";

import type { Tokens } from "./api/http";

const KEY = "pastry.tokens";

/** The browser preview has no secure storage, so it falls back to web storage. */
export async function loadTokens(): Promise<Tokens | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Tokens) : null;
  } catch {
    return null;
  }
}

export async function saveTokens(tokens: Tokens | null): Promise<void> {
  try {
    if (tokens) await AsyncStorage.setItem(KEY, JSON.stringify(tokens));
    else await AsyncStorage.removeItem(KEY);
  } catch {
    // The session still works until the page closes.
  }
}
