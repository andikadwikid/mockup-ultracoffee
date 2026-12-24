import { formatWeight } from "@/lib/format";
import { isOpen } from "@/lib/orders";
import type { Order, OrderStatus, Product, StockAdjustment, Variant } from "@/lib/types";

export interface StockRow {
  variantId: string;
  productSlug: string;
  productName: string;
  image: string;
  label: string;
  onShelf: number;
  /** Bags promised to orders that have not been shipped yet. */
  reserved: number;
  available: number;
}

export type StockLevel = "ok" | "low" | "sold-out";

export function variantLabel(variant: Pick<Variant, "weightGrams" | "grind">) {
  const weight = formatWeight(variant.weightGrams);
  if (!variant.grind) return weight;
  const name = variant.grind;
  const grind = name === "Whole bean" || name === "Tubruk" ? name.toLowerCase() : name;
  return `${weight}, ${grind}`;
}

/** Bags ordered of each variant, added up over the orders. */
export function bagsPerVariant(orders: Order[]) {
  const bags = new Map<string, number>();
  for (const order of orders) {
    for (const line of order.lines) {
      bags.set(line.variantId, (bags.get(line.variantId) ?? 0) + line.quantity);
    }
  }
  return bags;
}

/** Nothing stores "available": it follows from the shelf count and open orders. */
export function stockRows(products: Product[], orders: Order[]): StockRow[] {
  const reservedBags = bagsPerVariant(orders.filter((order) => isOpen(order.status)));
  return products.flatMap((product) =>
    product.variants.map((variant) => {
      const reserved = reservedBags.get(variant.id) ?? 0;
      return {
        variantId: variant.id,
        productSlug: product.slug,
        productName: product.name,
        image: product.images[0]?.src ?? "",
        label: variantLabel(variant),
        onShelf: variant.stockOnShelf,
        reserved,
        available: Math.max(0, variant.stockOnShelf - reserved),
      };
    }),
  );
}

export function stockLevel(available: number, lowLimit: number): StockLevel {
  if (available === 0) return "sold-out";
  return available <= lowLimit ? "low" : "ok";
}

export const soldPerVariant = (orders: Order[]) =>
  bagsPerVariant(orders.filter((order) => order.paidAt && order.status !== "Cancelled"));

export const hasLeftShelf = (status: OrderStatus) => status === "Shipped" || status === "Delivered";

/** Puts bags on the shelf (direction 1) or takes them off (direction -1). */
export function moveBags(products: Product[], bags: Map<string, number>, direction: 1 | -1): Product[] {
  if (bags.size === 0) return products;
  return products.map((product) => {
    if (!product.variants.some((variant) => bags.has(variant.id))) return product;
    return {
      ...product,
      variants: product.variants.map((variant) => ({
        ...variant,
        stockOnShelf: variant.stockOnShelf + direction * (bags.get(variant.id) ?? 0),
      })),
    };
  });
}

/** Bags leave the shelf when an order ships, and come back if that is undone. */
export function applyStatusToShelf(products: Product[], order: Order, nextStatus: OrderStatus): Product[] {
  const wasGone = hasLeftShelf(order.status);
  const isGone = hasLeftShelf(nextStatus);
  if (wasGone === isGone) return products;
  return moveBags(products, bagsPerVariant([order]), isGone ? -1 : 1);
}

export interface StockChange {
  id: string;
  at: string;
  label: string;
  change: number;
  reason: string;
  availableAfter: number;
}

/**
 * Stock history, newest first. Every order and hand-made change is one entry,
 * and "available after" is worked out backwards from today's count.
 */
export function stockHistory(
  products: Product[],
  orders: Order[],
  adjustments: StockAdjustment[],
  limit: number,
): StockChange[] {
  const rows = new Map(stockRows(products, orders).map((row) => [row.variantId, row]));
  const entries = [
    ...orders.flatMap((order) =>
      order.lines.flatMap((line) => {
        const placed = { variantId: line.variantId, at: order.placedAt, change: -line.quantity, reason: `Order ${order.number}` };
        if (!order.cancelledAt) return [placed];
        const reason = `${order.paidAt ? "Order cancelled" : "Payment expired"}, ${order.number}`;
        return [placed, { variantId: line.variantId, at: order.cancelledAt, change: line.quantity, reason }];
      }),
    ),
    ...adjustments.map((a) => ({ ...a, reason: "Changed by admin" })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  const running = new Map([...rows].map(([id, row]) => [id, row.available]));
  return entries.flatMap((entry, index) => {
    const row = rows.get(entry.variantId);
    if (!row) return [];
    const availableAfter = running.get(entry.variantId) ?? 0;
    running.set(entry.variantId, availableAfter - entry.change);
    return [{
      id: `${entry.variantId}-${entry.at}-${index}`,
      at: entry.at,
      label: `${row.productName}, ${row.label}`,
      change: entry.change,
      reason: entry.reason,
      availableAfter: Math.max(0, availableAfter),
    }];
  }).slice(0, limit);
}
