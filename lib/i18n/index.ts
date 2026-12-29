import { useMemo } from "react";

import { useStore } from "../store";
import {
  formatDate,
  formatMoney,
  translate,
  translatePlural,
  type Locale,
  type PluralKey,
  type Vars,
} from "./core";
import type { MessageKey } from "./en";

export * from "./core";
export type { MessageKey } from "./en";

/** Text, money and dates in the language and currency chosen in Settings. */
export function useI18n() {
  const { locale, currency } = useStore();
  return useMemo(() => {
    const activeLocale = locale as Locale;
    return {
      locale: activeLocale,
      currency,
      t: (key: MessageKey, vars?: Vars) => translate(activeLocale, key, vars),
      tn: (key: PluralKey, count: number) =>
        translatePlural(activeLocale, key, count),
      money: (cents: number) => formatMoney(cents, activeLocale, currency),
      date: (value: Date | number, options: Intl.DateTimeFormatOptions) =>
        formatDate(new Date(value), activeLocale, options),
    };
  }, [locale, currency]);
}

export type I18n = ReturnType<typeof useI18n>;
