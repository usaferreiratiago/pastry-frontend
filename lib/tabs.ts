import type { AndroidSymbol } from "expo-symbols";

import type { TabAction } from "@/components/tab-action-shared";

import type { MessageKey } from "./i18n";

export interface AppTab {
  name: string;
  title: MessageKey;
  sf: { default: "tray.full"; selected: "tray.full.fill" } | { default: "book"; selected: "book.fill" } | { default: "chart.bar"; selected: "chart.bar.fill" };
  md: AndroidSymbol;
  web: AndroidSymbol;
  /** The screen draws under the status bar itself. */
  fullBleed?: boolean;
}

/** The one list both tab layouts map over, so Quick view and the phones cannot drift apart. */
export const tabs: AppTab[] = [
  { name: "index", title: "tabs.counter", sf: { default: "tray.full", selected: "tray.full.fill" }, md: "receipt_long", web: "receipt_long", fullBleed: true },
  { name: "menu", title: "tabs.menu", sf: { default: "book", selected: "book.fill" }, md: "menu_book", web: "menu_book" },
  { name: "sales", title: "tabs.sales", sf: { default: "chart.bar", selected: "chart.bar.fill" }, md: "bar_chart", web: "bar_chart" },
];

export function newOrderAction(title: string): TabAction {
  return { title, sf: "plus", md: "add", web: "add", href: "/order/new" };
}
