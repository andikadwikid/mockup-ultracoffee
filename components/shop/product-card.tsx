"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProductImage } from "@/components/ui/product-image";
import { RoastLabel } from "@/components/ui/roast-label";
import { startingPrice, toCartLine, weightOptions } from "@/lib/catalog";
import { cx } from "@/lib/cx";
import { formatRupiah } from "@/lib/format";
import { addToCart } from "@/lib/stores/cart";
import type { Product } from "@/lib/types";

/** `isPreview` shows the card in the admin form without working links. */
export function ProductCard({ product, isPreview = false }: { product: Product; isPreview?: boolean }) {
  const [isAdded, setIsAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function add() {
    const [smallest] = weightOptions(product);
    if (!smallest) return;
    addToCart(toCartLine(product, smallest.weightGrams, product.grinds[0], 1));
    setIsAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIsAdded(false), 1500);
  }

  const image = product.images[0];
  const picture = (
    <span className="relative block aspect-4/5 overflow-hidden rounded-sm bg-white">
      {image && (
        <ProductImage
          src={image.src}
          alt={image.alt}
          fit={image.fit}
          sizes="(min-width: 63rem) 22rem, 50vw"
          className="transition-transform duration-250 group-hover:scale-[1.04]"
        />
      )}
    </span>
  );

  return (
    <article className="group flex h-full flex-col gap-4">
      {isPreview ? picture : (
        <Link href={`/product/${product.slug}`} tabIndex={-1} aria-hidden>
          {picture}
        </Link>
      )}
      <div className="flex flex-1 flex-col gap-1.5 text-[15px] leading-[1.4] text-muted">
        <h3 className="headline text-[23px] leading-[0.95] text-navy md:text-[28px]">
          {isPreview ? product.name : <Link href={`/product/${product.slug}`}>{product.name}</Link>}
        </h3>
        <p>{product.region}</p>
        <RoastLabel roast={product.roast} suffix=" roast" />
      </div>
      <p className="text-[19px] font-extrabold">{formatRupiah(startingPrice(product))}</p>
      <button
        type="button"
        disabled={isPreview}
        onClick={add}
        aria-label={isAdded ? undefined : `Add ${product.name} to cart`}
        className={cx(
          "h-12 rounded-sm border-[1.5px] border-navy text-[15px] font-bold transition-colors duration-150",
          isAdded ? "bg-navy text-cream" : "enabled:hover:border-orange enabled:hover:bg-orange",
        )}
      >
        <span aria-live="polite">{isAdded ? "Added" : "Add to Cart"}</span>
      </button>
    </article>
  );
}
