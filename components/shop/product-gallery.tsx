"use client";

import { useState } from "react";
import { ProductImage } from "@/components/ui/product-image";
import { cx } from "@/lib/cx";
import type { ProductImage as Photo } from "@/lib/types";

export function ProductGallery({ images }: { images: Photo[] }) {
  const [current, setCurrent] = useState(0);
  const main = images[current];
  if (!main) return <div className="aspect-square rounded-sm bg-white" />;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-sm bg-white">
        <ProductImage
          key={main.src}
          src={main.src}
          alt={main.alt}
          fit={main.fit}
          sizes="(min-width: 44rem) 45rem, 100vw"
          preload={current === 0}
          // The bag photo is narrower than the square, so its shadow fades out at the sides.
          className={cx(
            main.fit === "contain" &&
              "[mask-image:linear-gradient(90deg,transparent_10%,#000_21%,#000_79%,transparent_90%)]",
          )}
        />
      </div>
      <div className="grid grid-cols-4 gap-3">
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            aria-label={`Show photo ${index + 1}: ${image.alt}`}
            aria-pressed={index === current}
            onClick={() => setCurrent(index)}
            className={cx(
              "relative aspect-square overflow-hidden rounded-sm border-3 bg-white",
              index === current ? "border-navy" : "border-transparent",
            )}
          >
            <ProductImage src={image.src} fit={image.fit} sizes="12rem" />
          </button>
        ))}
      </div>
    </div>
  );
}
