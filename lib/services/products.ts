import { origins } from "@/lib/data/origins";
import { FEATURED_SLUGS, products } from "@/lib/data/products";

// Pages read data only through lib/services. To use a real backend, replace
// the bodies of these functions and keep their signatures.

export async function getOrigins() {
  return origins;
}

/** Every product, including hidden ones. For the admin. */
export async function getAllProducts() {
  return products;
}

/** Products customers can see. */
export async function getProducts() {
  return products.filter((product) => product.isVisible);
}

export async function getFeaturedProducts() {
  const visible = await getProducts();
  return FEATURED_SLUGS.flatMap((slug) => visible.find((p) => p.slug === slug) ?? []);
}

export async function getProduct(slug: string) {
  return (await getProducts()).find((product) => product.slug === slug);
}

/** Same origin counts most, then the same roast. */
export async function getRelatedProducts(slug: string, count = 4) {
  const visible = await getProducts();
  const current = visible.find((product) => product.slug === slug);
  if (!current) return [];
  const score = (p: (typeof visible)[number]) =>
    Number(p.origin === current.origin) * 2 + Number(p.roast === current.roast);
  return visible
    .filter((product) => product.slug !== slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}
