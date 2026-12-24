"use client";

import { createLocalStore } from "@/lib/stores/local-store";
import type { CartLine } from "@/lib/types";

export const MAX_BAGS = 20;

const store = createLocalStore<CartLine[]>("ultra-coffee-cart", []);

const clamp = (quantity: number) => Math.max(1, Math.min(MAX_BAGS, quantity));

export const useCart = store.useStore;

/** Adds a line, or more bags to it when the same variant is already there. */
export function addToCart(line: CartLine) {
  store.set((lines) => {
    const existing = lines.find((item) => item.id === line.id);
    if (!existing) return [...lines, { ...line, quantity: clamp(line.quantity) }];
    return lines.map((item) =>
      item.id === line.id ? { ...line, quantity: clamp(item.quantity + line.quantity) } : item,
    );
  });
}

export function setCartQuantity(id: string, quantity: number) {
  store.set((lines) =>
    lines.map((line) => (line.id === id ? { ...line, quantity: clamp(quantity) } : line)),
  );
}

export function removeFromCart(id: string) {
  store.set((lines) => lines.filter((line) => line.id !== id));
}

export function clearCart() {
  store.set(() => []);
}
