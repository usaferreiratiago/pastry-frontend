import { en, type MessageKey, type Messages } from "./en";
import { es } from "./es";
import { pt } from "./pt";

export type Locale = "en" | "pt" | "es";
export type Currency = "BRL" | "USD" | "EUR";

export const locales: { code: Locale; label: string; tag: string; currency: Currency }[] = [
  { code: "en", label: "English", tag: "en-US", currency: "USD" },
  { code: "pt", label: "Português", tag: "pt-BR", currency: "BRL" },
  { code: "es", label: "Español", tag: "es-ES", currency: "EUR" },
];

export const currencies: Currency[] = ["BRL", "USD", "EUR"];

const dictionaries: Record<Locale, Messages> = { en, pt, es };

/** The supported locale closest to a BCP 47 tag such as "pt-BR"; English when none matches. */
export function matchLocale(tag: string | undefined | null): Locale {
  const language = (tag ?? "").toLowerCase().split(/[-_]/)[0];
  return locales.find((l) => l.code === language)?.code ?? "en";
}

export function localeTag(locale: Locale): string {
  return locales.find((l) => l.code === locale)?.tag ?? "en-US";
}

export function defaultCurrency(locale: Locale): Currency {
  return locales.find((l) => l.code === locale)?.currency ?? "USD";
}

export type Vars = Record<string, string | number>;

function fill(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}

/** Translates a key, filling `{name}` placeholders. Falls back to English, then to the key. */
export function translate(locale: Locale, key: MessageKey, vars?: Vars): string {
  return fill(dictionaries[locale][key] ?? en[key] ?? key, vars);
}

export type PluralKey = "sales.sold" | "sales.orders";

/** Translates a counted phrase, picking the `_one` or `_other` form. */
export function translatePlural(locale: Locale, key: PluralKey, count: number): string {
  const form = count === 1 ? "one" : "other";
  return translate(locale, `${key}_${form}` as MessageKey, { count });
}

/** Money from integer cents, written the way the locale writes it. */
export function formatMoney(cents: number, locale: Locale, currency: Currency): string {
  const value = cents / 100;
  try {
    return new Intl.NumberFormat(localeTag(locale), { style: "currency", currency }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}

export function formatDate(date: Date, locale: Locale, options: Intl.DateTimeFormatOptions): string {
  try {
    return new Intl.DateTimeFormat(localeTag(locale), options).format(date);
  } catch {
    return date.toDateString();
  }
}

/** The device's language, as far as the runtime tells. */
export function deviceLocale(): Locale {
  try {
    return matchLocale(Intl.DateTimeFormat().resolvedOptions().locale);
  } catch {
    return "en";
  }
}
