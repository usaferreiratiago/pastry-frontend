import type { Order } from "./domain";

export function useOrderActions() {
  return {
    advance: async (_order: Order) => undefined,
    createOrder: async () => undefined,
    updateOrderStatus: async () => undefined,
    cancelOrder: async () => undefined,
  };
}
