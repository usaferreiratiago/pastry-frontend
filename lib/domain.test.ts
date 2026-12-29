import { describe, expect, test } from "bun:test";

import { nextStatus, orderTotal, parsePrice, salesByDay, topSellers, type Order } from "./domain";
import { formatMoney, matchLocale, translate, translatePlural } from "./i18n/core";

const order = (over: Partial<Order>): Order => ({
  id: "o",
  number: 1,
  customer: "",
  status: "done",
  createdAt: new Date(2026, 11, 29, 12).getTime(),
  lines: [{ itemId: "beef", name: "Beef", priceCents: 1200, qty: 2 }],
  ...over,
});

describe("orders", () => {
  test("total is price times quantity over every line", () => {
    const lines = [
      { itemId: "a", name: "A", priceCents: 1250, qty: 2 },
      { itemId: "b", name: "B", priceCents: 900, qty: 1 },
    ];
    expect(orderTotal({ lines })).toBe(3400);
  });

  test("an order moves new, frying, ready, handed over and then stops", () => {
    expect(nextStatus("new")).toBe("frying");
    expect(nextStatus("frying")).toBe("ready");
    expect(nextStatus("ready")).toBe("done");
    expect(nextStatus("done")).toBeNull();
    expect(nextStatus("canceled")).toBeNull();
  });

  test("canceled orders are not sales", () => {
    const now = new Date(2026, 11, 29, 18).getTime();
    const days = salesByDay([order({}), order({ id: "x", status: "canceled" })], 7, now);
    expect(days).toHaveLength(7);
    expect(days[6]).toMatchObject({ totalCents: 2400, orders: 1 });
    expect(topSellers([order({}), order({ id: "x", status: "canceled" })], 0, 5)[0].qty).toBe(2);
  });
});

describe("prices", () => {
  test("takes a comma or a dot, a currency sign and thousands marks", () => {
    expect(parsePrice("12,50")).toBe(1250);
    expect(parsePrice("12.5")).toBe(1250);
    expect(parsePrice("R$ 7")).toBe(700);
    expect(parsePrice("1.250,00")).toBe(125000);
    expect(parsePrice("")).toBeNull();
    expect(parsePrice("0")).toBeNull();
  });
});

describe("languages", () => {
  test("picks the closest supported language and falls back to English", () => {
    expect(matchLocale("pt-BR")).toBe("pt");
    expect(matchLocale("es_MX")).toBe("es");
    expect(matchLocale("de-DE")).toBe("en");
  });

  test("fills placeholders and plural forms", () => {
    expect(translate("pt", "toast.created", { number: 12 })).toBe("Pedido 12 enviado para a cozinha");
    expect(translatePlural("en", "sales.orders", 1)).toBe("1 order");
    expect(translatePlural("es", "sales.orders", 3)).toBe("3 pedidos");
  });

  test("formats money from cents", () => {
    expect(formatMoney(1250, "en", "USD")).toBe("$12.50");
  });
});
