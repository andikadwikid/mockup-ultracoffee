import Image from "next/image";
import { cx } from "@/lib/cx";

/** Fills its parent, which needs `relative` and a size. */
export function ProductImage({
  src,
  alt = "",
  sizes,
  fit = "contain",
  className,
  preload,
}: {
  src: string;
  alt?: string;
  sizes: string;
  fit?: "contain" | "cover";
  className?: string;
  preload?: boolean;
}) {
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      // Photos picked in the admin are data URLs, which the optimizer can't read.
      unoptimized={src.startsWith("data:")}
      className={cx(fit === "contain" ? "object-contain" : "object-cover", className)}
    />
  );
}
