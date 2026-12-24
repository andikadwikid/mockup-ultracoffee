import { startingPrice } from "@/lib/catalog";
import type { OriginName, Product, RoastLevel } from "@/lib/types";

export const priceBands = {
  any: { label: "Any price", min: 0, max: Infinity },
  low: { label: "Under Rp\u00a0100.000", min: 0, max: 99_999 },
  middle: { label: "Rp\u00a0100.000 to 110.000", min: 100_000, max: 110_000 },
  high: { label: "Over Rp\u00a0110.000", min: 110_001, max: Infinity },
} as const;
export type PriceBand = keyof typeof priceBands;

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-up", label: "Price, low to high" },
  { value: "price-down", label: "Price, high to low" },
  { value: "name", label: "Name, A to Z" },
] as const;
export type SortKey = (typeof sortOptions)[number]["value"];

export interface Filters {
  query: string;
  origins: OriginName[];
  roasts: RoastLevel[];
  price: PriceBand;
}

export const noFilters: Filters = { query: "", origins: [], roasts: [], price: "any" };

export function filterProducts(products: Product[], { query, origins, roasts, price }: Filters) {
  const words = query.trim().toLowerCase();
  const { min, max } = priceBands[price];
  return products.filter((product) => {
    const from = startingPrice(product);
    const text = [product.name, product.region, ...product.tastingNotes].join(" ").toLowerCase();
    return (
      (!origins.length || origins.includes(product.origin)) &&
      (!roasts.length || roasts.includes(product.roast)) &&
      from >= min &&
      from <= max &&
      text.includes(words)
    );
  });
}

export function sortProducts(products: Product[], sort: SortKey) {
  if (sort === "featured") return products;
  return [...products].sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    const difference = startingPrice(a) - startingPrice(b);
    return sort === "price-up" ? difference : -difference;
  });
}
