import type { CartLine, Grind, Product, Variant } from "@/lib/types";

/** Weights on sale, smallest first, with their price. */
export function weightOptions(product: Product) {
  const byWeight = new Map<number, Variant>();
  for (const variant of product.variants) {
    if (!byWeight.has(variant.weightGrams)) byWeight.set(variant.weightGrams, variant);
  }
  return [...byWeight.values()].sort((a, b) => a.weightGrams - b.weightGrams);
}

/** For example gayo-natural-250, or mandailing-grade-1-250-french-press. */
export function variantIdOf(slug: string, weightGrams: number, grind?: Grind) {
  const id = `${slug}-${weightGrams}`;
  return grind ? `${id}-${grind.toLowerCase().replaceAll(" ", "-")}` : id;
}

export function startingPrice(product: Product) {
  return product.variants.length
    ? Math.min(...product.variants.map((variant) => variant.price))
    : 0;
}

export function findVariant(product: Product, weightGrams: number, grind: Grind) {
  return product.variants.find(
    (variant) =>
      variant.weightGrams === weightGrams &&
      (variant.grind === undefined || variant.grind === grind),
  );
}

export function toCartLine(
  product: Product,
  weightGrams: number,
  grind: Grind,
  quantity: number,
): CartLine {
  const variant = findVariant(product, weightGrams, grind);
  if (!variant) {
    throw new Error(`${product.name} has no ${weightGrams} g variant for ${grind}`);
  }
  return {
    id: `${product.slug}-${weightGrams}-${grind}`,
    variantId: variant.id,
    productSlug: product.slug,
    productName: product.name,
    image: product.images[0]?.src ?? "",
    weightGrams,
    parcelGrams: variant.parcelGrams,
    grind,
    unitPrice: variant.price,
    quantity,
  };
}

export const countBags = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity, 0);

export const subtotalOf = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);

export const parcelGramsOf = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity * line.parcelGrams, 0);
