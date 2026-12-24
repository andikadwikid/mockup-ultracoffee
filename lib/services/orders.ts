import { orders } from "@/lib/data/orders";
import { stockAdjustments } from "@/lib/data/stock-adjustments";
import { DUMMY_NOW } from "@/lib/data/today";
import { matchesOrder } from "@/lib/orders";

export async function getOrders() {
  return orders;
}

/** Finds an order only when the WhatsApp number or email matches too. */
export async function trackOrder(number: string, contact: string) {
  return orders.find((order) => matchesOrder(order, number, contact)) ?? null;
}

export async function getStockAdjustments() {
  return stockAdjustments;
}

/** The moment the dummy data was written. Replace with the real time later. */
export async function getStoreTime() {
  return DUMMY_NOW;
}
