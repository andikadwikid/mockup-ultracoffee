import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalog } from "@/components/shop/catalog";
import { LoadingPreview } from "@/components/ui/loading-preview";
import { getProducts } from "@/lib/services/products";
import { ORIGIN_NAMES } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop",
  description: "Nine single-origin coffees from Gayo, Toraja, Kintamani, Flores and Mandailing.",
};

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const products = await getProducts();
  return (
    <Suspense fallback={<LoadingPreview><Catalog products={products} /></LoadingPreview>}>
      <CatalogFromUrl searchParams={searchParams} products={products} />
    </Suspense>
  );
}

/** Links on the homepage open the shop with one origin chosen: /shop?origin=Gayo */
async function CatalogFromUrl({
  searchParams,
  products,
}: Pick<PageProps<"/shop">, "searchParams"> & { products: React.ComponentProps<typeof Catalog>["products"] }) {
  const { origin } = await searchParams;
  const initialOrigin = ORIGIN_NAMES.find((name) => name === origin);
  return <Catalog key={initialOrigin ?? "all"} products={products} initialOrigin={initialOrigin} />;
}
