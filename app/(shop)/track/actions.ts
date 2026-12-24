"use server";

import { trackOrder } from "@/lib/services/orders";

/** Runs on the server, so the full order list never reaches the browser. */
export async function findOrder(number: string, contact: string) {
  return trackOrder(String(number), String(contact));
}
