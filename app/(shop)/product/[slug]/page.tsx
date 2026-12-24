import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductPurchase } from "@/components/shop/product-purchase";
import { getProduct, getProducts, getRelatedProducts } from "@/lib/services/products";
import type { BrewRecipe } from "@/lib/types";

const sectionTitle = "headline text-[52px] lg:text-[72px]";

// Every product is built ahead of time, so this page opens fast without a
// loading placeholder.
export const instant = false;

export async function generateStaticParams() {
  return (await getProducts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  return {
    title: product.name,
    description: `${product.roast} roast from ${product.region}. ${product.tastingNotes.join(", ")}.`,
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(slug);

  return (
    <>
      <section className="shell pt-4 pb-18 lg:pb-26">
        <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-2.5 text-[15px]">
          <Link href="/shop" className="flex min-h-11 items-center font-semibold underline">Shop</Link>
          <span aria-hidden>/</span>
          <span aria-current="page">{product.name}</span>
        </nav>
        <div className="grid items-start gap-7 md:grid-cols-[1.12fr_1fr] md:gap-10 lg:gap-18">
          <ProductGallery images={product.images} />
          <ProductPurchase product={product} />
        </div>
      </section>

      <section className="on-dark bg-navy text-cream">
        <div className="shell grid items-start gap-10 py-16 lg:grid-cols-[1fr_1.35fr] lg:gap-18 lg:py-26">
          <div className="flex flex-col gap-6">
            <h2 className={sectionTitle}>{product.headline}</h2>
            {product.description.map((paragraph) => (
              <p key={paragraph} className="max-w-[48ch] text-[17px] text-pretty text-[#dddcd3]">{paragraph}</p>
            ))}
          </div>
          <BrewingTable recipes={product.brewing} />
        </div>
      </section>

      <section className="shell pt-16 pb-20 lg:pt-26 lg:pb-30">
        <h2 className={`${sectionTitle} mb-10`}>If you like this</h2>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-9 md:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
          {related.map((item) => (
            <li key={item.slug}>
              <ProductCard product={item} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function BrewingTable({ recipes }: { recipes: BrewRecipe[] }) {
  const cell = "border-b border-navy-line py-4 pr-1.5 md:pr-3";
  return (
    <div>
      <h2 className="headline mb-2 text-[40px]">How to brew it</h2>
      <table className="w-full border-separate border-spacing-0 text-left text-[15px] md:text-base [&_tbody_tr:last-child>*]:border-b-0">
        <thead>
          <tr className="text-orange [&_th]:font-semibold">
            <th scope="col" className={`${cell} w-[32%]`}>Method</th>
            <th scope="col" className={cell}>Coffee</th>
            <th scope="col" className={cell}>Water</th>
            <th scope="col" className={cell}>Heat</th>
            <th scope="col" className={cell}>Time</th>
          </tr>
        </thead>
        <tbody>
          {recipes.map((recipe) => (
            <tr key={recipe.method}>
              <th scope="row" className={`${cell} text-base font-extrabold md:text-[19px]`}>{recipe.method}</th>
              <td className={cell}>{recipe.coffeeGrams} g</td>
              <td className={cell}>{recipe.waterMl} ml</td>
              <td className={cell}>{recipe.temperatureC} °C</td>
              <td className={cell}>{recipe.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
