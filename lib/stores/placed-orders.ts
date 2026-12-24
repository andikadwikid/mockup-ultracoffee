"use client";

import { PAYMENT_WINDOW_MS, withStatus } from "@/lib/orders";
import { createLocalStore } from "@/lib/stores/local-store";
import { toIsoDay } from "@/lib/format";
import type { Address, CartLine, Customer, Order, OrderShipping } from "@/lib/types";

/**
 * Orders placed in this browser. They stand in for the backend: the payment,
 * tracking and admin pages all read them from here.
 */
const store = createLocalStore<Order[]>("ultra-coffee-orders", []);

/** The last number used by the dummy orders. */
const LAST_DUMMY_NUMBER = 187;

export const usePlacedOrders = store.useStore;

export function placeOrder(details: {
  customer: Customer;
  address: Address;
  lines: CartLine[];
  shipping: OrderShipping;
}): Order {
  // Whole seconds, so the countdown starts at exactly 60:00.
  const now = new Date(Math.floor(Date.now() / 1000) * 1000);
  const day = toIsoDay(now.toISOString()).slice(2).replaceAll("-", "");
  const sequence = LAST_DUMMY_NUMBER + store.get().length + 1;
  const order: Order = {
    ...details,
    number: `UC-${day}-${String(sequence).padStart(4, "0")}`,
    status: "Awaiting payment",
    placedAt: now.toISOString(),
    payBefore: new Date(now.getTime() + PAYMENT_WINDOW_MS).toISOString(),
  };
  store.set((orders) => [order, ...orders]);
  return order;
}

export function updatePlacedOrder(number: string, update: (order: Order) => Order) {
  store.set((orders) =>
    orders.map((order) => (order.number === number ? update(order) : order)),
  );
}

/** Stands in for the backend job that cancels orders nobody paid for. */
export function cancelExpiredOrders() {
  const now = Date.now();
  const isExpired = (order: Order) =>
    order.status === "Awaiting payment" && Date.parse(order.payBefore) <= now;
  if (!store.get().some(isExpired)) return;
  store.set((orders) =>
    orders.map((order) => (isExpired(order) ? withStatus(order, "Cancelled", order.payBefore) : order)),
  );
}
